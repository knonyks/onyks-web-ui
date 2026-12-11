import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksFileExplorer, OnyksItem } from '../components/file-explorer';
import type { OnyksPath } from '../components/path';

type ExplorerArgs = {
    content: OnyksItem[];
    size: string;
    view: string;
    multiple: boolean;
    'empty-alert': string;
    onSelect: (e: Event) => void;
    onEnterFolder: (e: Event) => void;
};

const FILES: OnyksItem[] = [
    { type: 'folder', name: 'Documents', meta: '12 items' },
    { type: 'folder', name: 'Music', meta: '3 items' },
    { type: 'folder', name: 'Pictures', meta: '48 items' },
    { type: 'file', name: 'budget-2026.xlsx', meta: '24 KB', icon: 'F367' },
    { type: 'file', name: 'notes.txt', meta: '2 KB', icon: 'F38B' },
    { type: 'file', name: 'presentation.pdf', meta: '1.2 MB', icon: 'F63E' },
    { type: 'file', name: 'song.mp3', meta: '4.8 MB', icon: 'F377' },
    { type: 'file', name: 'photo.jpg', meta: '3.1 MB', icon: 'F36D' }
];

const attrs = (a: ExplorerArgs) => [
    a.size !== 'm' ? `size="${a.size}"` : '',
    a.view !== 'list' ? `view="${a.view}"` : '',
    a.multiple ? 'multiple' : '',
    `empty-alert="${a['empty-alert']}"`
].filter(Boolean).join(' ');

const meta: Meta<ExplorerArgs> = {
    title: 'ONYKS WebUI/Unstable or unverified/File Explorer',
    component: 'onyks-file-explorer',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-file-explorer
            .content=${a.content}
            size=${a.size}
            view=${a.view}
            ?multiple=${a.multiple}
            empty-alert=${a['empty-alert']}
            @select=${a.onSelect}
            @enter-folder=${a.onEnterFolder}
        ></onyks-file-explorer>
    `,
    argTypes: {
        content: { description: 'Items: `{ type, name, id?, meta?, icon? }`. `id` defaults to `name`; set it when names can repeat.', control: 'object', table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        view: { description: '`list` (rows with `meta`) or `grid` (large icons).', control: { type: 'inline-radio' }, options: ['list', 'grid'], table: { category: 'properties' } },
        multiple: { description: 'Ctrl/⌘+click toggles, Shift+click selects a range, Ctrl/⌘+A selects all.', control: 'boolean', table: { category: 'properties' } },
        'empty-alert': { description: 'Text shown for an empty folder.', control: 'text', table: { category: 'properties' } },
        onSelect: { name: 'select', description: 'Selection changed. `detail: { items }`', table: { category: 'events' } },
        onEnterFolder: { name: 'enter-folder', description: 'A folder was opened (double click or Enter). `detail: { folder }`. `item-open` fires for every item.', table: { category: 'events' } }
    },
    args: {
        content: FILES,
        size: 'm',
        view: 'list',
        multiple: false,
        'empty-alert': 'This folder is empty',
        onSelect: fn(),
        onEnterFolder: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
Files and folders with selection and full keyboard support:
↑ ↓ (and ← → in grid view) move, Home / End jump, Space selects, **Enter opens**, Ctrl/⌘+A selects all, Escape clears.
The \`types\` property maps item types to icons and says which types open like folders. \`getSelectedItems()\`, \`selectAll()\` and \`clearSelection()\` are available on the element.
`
            },
            source: {
                transform: (_c: string, ctx: { args: ExplorerArgs }) => [
                    `<onyks-file-explorer id="explorer" ${attrs(ctx.args)}></onyks-file-explorer>`,
                    '',
                    '<script>',
                    '    const explorer = document.querySelector(\'#explorer\');',
                    '    explorer.content = [',
                    '        { type: \'folder\', name: \'Documents\', meta: \'12 items\' },',
                    '        { type: \'file\', name: \'notes.txt\', meta: \'2 KB\', icon: \'F38B\' }',
                    '    ];',
                    '    explorer.addEventListener(\'select\', (e) => console.log(e.detail.items));',
                    '    explorer.addEventListener(\'enter-folder\', (e) => console.log(e.detail.folder));',
                    '</script>'
                ].join('\n')
            }
        }
    }
};

export default meta;
type Story = StoryObj<ExplorerArgs>;

const explorerIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-file-explorer') as OnyksFileExplorer;
const items = (el: OnyksFileExplorer) => Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>('.item'));

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const el = explorerIn(canvasElement);

        await userEvent.click(items(el)[3]);
        await expect(el.getSelectedItems().map((i) => i.name)).toEqual(['budget-2026.xlsx']);
        await expect(items(el)[3]).toHaveAttribute('aria-selected', 'true');

        await userEvent.keyboard('{ArrowDown}');
        await waitFor(() => expect(el.getSelectedItems().map((i) => i.name)).toEqual(['notes.txt']));
        await userEvent.keyboard('{Home}{Enter}');
        await expect(args.onEnterFolder).toHaveBeenCalledTimes(1);
    }
};

export const Multiple: Story = {
    args: { multiple: true },
    play: async ({ canvasElement }) =>
    {
        const el = explorerIn(canvasElement);
        const user = userEvent.setup();

        await user.click(items(el)[0]);
        await user.keyboard('{Shift>}');
        await user.click(items(el)[2]);
        await user.keyboard('{/Shift}');
        await expect(el.getSelectedItems()).toHaveLength(3);

        await user.keyboard('{Control>}');
        await user.click(items(el)[1]);
        await user.keyboard('{/Control}');
        await expect(el.getSelectedItems().map((i) => i.name)).toEqual(['Documents', 'Pictures']);
    }
};

export const Grid: Story = {
    name: 'Grid view',
    args: { view: 'grid' }
};

export const Empty: Story = {
    args: { content: [] }
};

const TREE: Record<string, OnyksItem[]> = {
    Home: [
        { type: 'folder', name: 'Music', meta: '2 items' },
        { type: 'folder', name: 'Documents', meta: '1 item' },
        { type: 'file', name: 'readme.md', meta: '1 KB', icon: 'F38B' }
    ],
    Music: [
        { type: 'folder', name: 'Shakira', meta: '2 items' },
        { type: 'folder', name: 'Zenek Martyniuk', meta: '2 items' }
    ],
    Shakira: [
        { type: 'file', name: 'La La La (Brazil 2014).mp3', meta: '4.1 MB', icon: 'F377' },
        { type: 'file', name: 'Waka Waka.flac', meta: '28 MB', icon: 'F377' }
    ],
    'Zenek Martyniuk': [
        { type: 'file', name: 'Przez Twe oczy zielone.mp3', meta: '3.9 MB', icon: 'F377' },
        { type: 'file', name: 'Przekorny los.mp3', meta: '4.2 MB', icon: 'F377' }
    ],
    Documents: []
};

export const WithPath: Story = {
    name: 'With path navigation',
    parameters: {
        controls: { include: ['size', 'view'] },
        docs: {
            description: { story: 'Double-click (or Enter on) a folder to open it; click the path to go back.' },
            source: {
                code: [
                    '<onyks-path id="path"></onyks-path>',
                    '<onyks-file-explorer id="explorer"></onyks-file-explorer>',
                    '',
                    '<script>',
                    '    const path = document.querySelector(\'#path\');',
                    '    const explorer = document.querySelector(\'#explorer\');',
                    '    const open = (folder) => explorer.content = loadFolder(folder); // your data source',
                    '',
                    '    path.content = [\'Home\'];',
                    '    open(\'Home\');',
                    '',
                    '    explorer.addEventListener(\'enter-folder\', (e) =>',
                    '    {',
                    '        path.content = [...path.content, e.detail.folder.name];',
                    '        open(e.detail.folder.name);',
                    '    });',
                    '    path.addEventListener(\'change\', (e) => open(e.detail.path.at(-1)));',
                    '</script>'
                ].join('\n')
            }
        }
    },
    render: (a) =>
    {
        const open = (root: HTMLElement, folder: string) =>
        {
            (root.querySelector('onyks-file-explorer') as OnyksFileExplorer).content = TREE[folder] ?? [];
        };

        return html`
            <div style="display: grid; gap: 8px;">
                <onyks-path
                    home
                    size=${a.size}
                    .content=${['Home']}
                    @change=${(e: CustomEvent) => open((e.target as HTMLElement).parentElement!, e.detail.path.at(-1))}
                ></onyks-path>
                <onyks-file-explorer
                    size=${a.size}
                    view=${a.view}
                    .content=${TREE.Home}
                    @enter-folder=${(e: CustomEvent) =>
                    {
                        const root = (e.target as HTMLElement).parentElement!;
                        const path = root.querySelector('onyks-path') as OnyksPath;
                        path.content = [...path.content, e.detail.folder.name];
                        open(root, e.detail.folder.name);
                    }}
                ></onyks-file-explorer>
            </div>
        `;
    },
    play: async ({ canvasElement }) =>
    {
        const el = explorerIn(canvasElement);
        const path = canvasElement.querySelector('onyks-path') as OnyksPath;

        await userEvent.dblClick(items(el)[0]);
        await waitFor(() => expect(path.content).toEqual(['Home', 'Music']));
        await waitFor(() => expect(items(el)[0]).toHaveTextContent('Shakira'));

        await userEvent.click(path.shadowRoot!.querySelector('button.item') as HTMLElement);
        await waitFor(() => expect(path.content).toEqual(['Home']));
        await waitFor(() => expect(items(el)[0]).toHaveTextContent('Music'));
    }
};
