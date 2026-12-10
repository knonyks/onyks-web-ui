import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksPath } from '../components/path';

type PathArgs = {
    content: string[];
    size: string;
    variant: string;
    home: boolean;
    'max-items': number;
    disabled: boolean;
    onChange: (e: Event) => void;
};

const attrs = (a: PathArgs) => [
    a.size !== 'm' ? `size="${a.size}"` : '',
    a.variant !== 'default' ? `variant="${a.variant}"` : '',
    a.home ? 'home' : '',
    a['max-items'] ? `max-items="${a['max-items']}"` : '',
    a.disabled ? 'disabled' : ''
].filter(Boolean).join(' ');

const meta: Meta<PathArgs> = {
    title: 'ONYKS WebUI/Path',
    component: 'onyks-path',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-path
            .content=${[...a.content]}
            size=${a.size}
            variant=${a.variant}
            ?home=${a.home}
            max-items=${a['max-items']}
            ?disabled=${a.disabled}
            @change=${(e: CustomEvent) =>
            {
                // eslint-disable-next-line no-console
                console.log('change', e.detail);
                a.onChange(e);
            }}
        ></onyks-path>
    `,
    argTypes: {
        content: { description: 'Path items from the root to the current location (JavaScript property).', control: 'object', table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        variant: { description: '`default` (text links) or `pills` (the current location highlighted).', control: { type: 'inline-radio' }, options: ['default', 'pills'], table: { category: 'properties' } },
        home: { description: 'Show a home icon for the first item.', control: 'boolean', table: { category: 'properties' } },
        'max-items': { description: 'Collapse the middle of long paths to "…" (click to expand). `0` shows all.', control: { type: 'number', min: 0 }, table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        onChange: { name: 'change', description: 'An item was clicked. `detail: { path, index }`. Cancelable: prevent it to set `content` yourself.', table: { category: 'events' } }
    },
    args: {
        content: ['Home', 'Projects', 'ONYKS', 'onyks-web-ui', 'src', 'components'],
        size: 'm',
        variant: 'default',
        home: false,
        'max-items': 0,
        disabled: false,
        onChange: fn()
    },
    parameters: {
        docs: {
            description: {
                component: 'Breadcrumb navigation. Clicking an item shortens the path to it and fires `change`; the last item is the current location.'
            },
            source: {
                transform: (_c: string, ctx: { args: PathArgs }) =>
                {
                    const a = attrs(ctx.args);
                    return [
                        `<onyks-path id="path"${a ? ' ' + a : ''}></onyks-path>`,
                        '',
                        '<script>',
                        '    const path = document.querySelector(\'#path\');',
                        `    path.content = ${JSON.stringify(ctx.args.content)};`,
                        '    path.addEventListener(\'change\', (e) => console.log(e.detail.path));',
                        '</script>'
                    ].join('\n');
                }
            }
        }
    }
};

export default meta;
type Story = StoryObj<PathArgs>;

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const path = canvasElement.querySelector('onyks-path') as OnyksPath;
        const current = path.shadowRoot!.querySelector('[aria-current="page"]');
        await expect(current).toHaveTextContent('components');

        const buttons = path.shadowRoot!.querySelectorAll('button.item');
        await userEvent.click(buttons[1] as HTMLElement);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(path.content).toEqual(['Home', 'Projects']));

        path.content = [...args.content];
        (args.onChange as ReturnType<typeof fn>).mockClear();
    }
};

export const Pills: Story = {
    args: { variant: 'pills' }
};

export const WithHome: Story = {
    name: 'With home icon',
    args: { home: true }
};

export const Collapsed: Story = {
    name: 'Long path collapsed',
    args: { 'max-items': 3, home: true },
    play: async ({ canvasElement }) =>
    {
        const path = canvasElement.querySelector('onyks-path') as OnyksPath;
        await expect(path.shadowRoot!.querySelectorAll('li')).toHaveLength(4);

        await userEvent.click(path.shadowRoot!.querySelector('.more') as HTMLElement);
        await waitFor(() => expect(path.shadowRoot!.querySelectorAll('li')).toHaveLength(6));
    }
};
