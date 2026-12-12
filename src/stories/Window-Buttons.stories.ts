import { html, nothing } from 'lit';
import type { ArgTypes, Decorator, Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksWindowBar, OnyksWindowLabels } from '../components/window-buttons';
import { jsValue, prettySource, withScript } from './source';

type BarArgs = {
    heading: string;
    variant: string;
    size: string;
    controls: string;
    maximized: boolean;
    inactive: boolean;
    radius: boolean;
    border: boolean;
    labels: OnyksWindowLabels;
    actions: boolean;
    onMinimize: (e: Event) => void;
    onMaximize: (e: Event) => void;
    onClose: (e: Event) => void;
};

const logged = (name: string, handler: (e: Event) => void) => (e: Event) =>
{
    // eslint-disable-next-line no-console
    console.log(name, (e as CustomEvent).detail ?? '');
    handler(e);
};

const EVENTS_SCRIPT = [
    'const bar = document.querySelector(\'onyks-window-bar\');',
    '',
    '// appWindow – the window API of your app, e.g. Electron or Tauri',
    'bar.addEventListener(\'window-minimize\', () => appWindow.minimize());',
    'bar.addEventListener(\'window-maximize\', (e) => (e.detail.maximized ? appWindow.maximize() : appWindow.unmaximize()));',
    'bar.addEventListener(\'window-close\', () => appWindow.close());'
];

// a window around the bar; a decorator, so "Show code" shows only the bar
const inWindow: Decorator = (story) => html`
    <div style="max-width: 720px; border: 1px solid var(--onyks-surface-1-border); border-radius: var(--onyks-radius-md); overflow: hidden; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.25);">
        ${story()}
        <div style="height: 220px; padding: var(--onyks-spacing-md); background: var(--onyks-surface-2); color: var(--onyks-on-surface-1); font-family: var(--onyks-font);">
            Window content
        </div>
    </div>
`;

const renderBar = (a: BarArgs) => html`
    <onyks-window-bar
        heading=${a.heading}
        variant=${a.variant}
        size=${a.size}
        controls=${a.controls}
        ?maximized=${a.maximized}
        ?inactive=${a.inactive}
        ?radius=${a.radius}
        ?border=${a.border}
        .labels=${a.labels}
        @window-minimize=${logged('window-minimize', a.onMinimize)}
        @window-maximize=${logged('window-maximize', a.onMaximize)}
        @window-close=${logged('window-close', a.onClose)}
    >
        <img slot="icon" src="icon.png" alt="" style="height: 16px;" />
        ${a.actions
            ? html`
                <onyks-button slot="actions" size="s" variant="ghost" icon="F52A">Search</onyks-button>
                <onyks-button slot="actions" size="s" variant="ghost" icon="F3E5">Settings</onyks-button>
            `
            : nothing}
    </onyks-window-bar>
`;

const barIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-window-bar') as OnyksWindowBar;

const buttonIn = (bar: OnyksWindowBar, type: string) =>
    bar.shadowRoot!.querySelector(`onyks-window-button[type="${type}"]`)!.shadowRoot!.querySelector('button') as HTMLButtonElement;

// attributes, slots, methods and events of the elements used inside, shown in the table of the main element
const BUTTON_PARTS: ArgTypes = {
    button_type: { name: 'type', description: '`minimize`, `maximize`, `restore` or `close` (default).', control: false, table: { category: '<onyks-window-button>', type: { summary: 'attribute' } } },
    button_variant: { name: 'variant', description: '`windows` (default) or `mac`.', control: false, table: { category: '<onyks-window-button>', type: { summary: 'attribute' } } },
    button_size: { name: 'size', description: '`s`, `m` (default), `l` or `xl`.', control: false, table: { category: '<onyks-window-button>', type: { summary: 'attribute' } } },
    button_disabled: { name: 'disabled', description: 'The button cannot be clicked.', control: false, table: { category: '<onyks-window-button>', type: { summary: 'attribute' } } },
    button_inactive: { name: 'inactive', description: 'The window is not focused: grey circle in `mac`.', control: false, table: { category: '<onyks-window-button>', type: { summary: 'attribute' } } },
    button_label: { name: 'label', description: 'Name for screen readers and the tooltip. Default: the type, e.g. `Close`.', control: false, table: { category: '<onyks-window-button>', type: { summary: 'attribute' } } },
    button_click: { name: 'click', description: 'The normal click event of the button.', control: false, table: { category: '<onyks-window-button>', type: { summary: 'event' } } }
};

const meta: Meta<BarArgs> = {
    title: 'ONYKS WebUI/Window Bar & Buttons',
    component: 'onyks-window-bar',
    tags: ['autodocs'],
    render: renderBar,
    argTypes: {
        heading: { description: 'Window title. For your own title content use the default slot instead.', control: 'text', table: { category: 'properties' } },
        variant: { description: '`windows` – rectangular controls on the right. `mac` – coloured circles on the left and a centred title.', control: { type: 'inline-radio' }, options: ['windows', 'mac'], table: { category: 'properties' } },
        size: { description: 'Height of the bar.', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        controls: { description: 'Which controls to show, separated by spaces: `minimize maximize close`. Their order follows the platform.', control: 'text', table: { category: 'properties' } },
        maximized: { description: 'The window is maximized: the maximize button becomes "restore". Changes by itself on click, unless `window-maximize` is prevented.', control: 'boolean', table: { category: 'properties' } },
        inactive: { description: 'The window is not focused: the title and the controls are dimmed (grey circles in `mac`).', control: 'boolean', table: { category: 'properties' } },
        radius: { description: 'Rounded top corners.', control: 'boolean', table: { category: 'properties' } },
        border: { description: 'Border around the bar.', control: 'boolean', table: { category: 'properties' } },
        labels: {
            description: 'Names of the buttons read by screen readers and shown as tooltips, set from JavaScript – e.g. translated: `{ minimize, maximize, restore, close, controls }`. `controls` names the whole group. Missing names stay in English.',
            control: 'object',
            table: { category: 'properties', type: { summary: 'OnyksWindowLabels' } }
        },
        actions: { description: 'Example content of the `actions` slot – extra buttons next to the window controls. The default slot replaces the title, the `icon` slot holds the app icon.', control: 'boolean', table: { category: 'slots' } },
        onMinimize: { name: 'window-minimize', description: 'Minimize was clicked. Cancelable.', table: { category: 'events' } },
        onMaximize: { name: 'window-maximize', description: 'Maximize / restore was clicked or the empty bar was double-clicked. `detail: { maximized }` is the new state. Call `e.preventDefault()` to keep `maximized` unchanged.', table: { category: 'events' } },
        onClose: { name: 'window-close', description: 'Close was clicked. Cancelable.', table: { category: 'events' } },
        ...BUTTON_PARTS
    },
    args: {
        heading: 'Untitled — ONYKS Editor',
        variant: 'windows',
        size: 'm',
        controls: 'minimize maximize close',
        maximized: false,
        inactive: false,
        radius: false,
        border: false,
        labels: {},
        actions: false,
        onMinimize: fn(),
        onMaximize: fn(),
        onClose: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
A title bar with window controls for desktop apps (Electron, Tauri) or for window-like panels.

- \`variant="windows"\` – minimize, maximize and close on the right; close turns red on hover.
- \`variant="mac"\` – coloured circles on the left, their symbols appear on hover, the title is centred.
- Double-clicking the empty bar maximizes or restores the window.
- In a frameless Electron or Tauri window the bar lets you drag the window (\`app-region: drag\`); its buttons and the slotted actions stay clickable.
- The bar only sends events – connect them to your app's window API.

\`<onyks-window-button type="minimize | maximize | restore | close">\` can also be used on its own.
`
            },
            source: {
                excludeDecorators: true,
                transform: (code: string) => withScript(code, EVENTS_SCRIPT)
            }
        }
    }
};

export default meta;
type Story = StoryObj<BarArgs>;

export const Windows: Story = {
    decorators: [inWindow],
    play: async ({ canvasElement, args }) =>
    {
        const bar = barIn(canvasElement);
        await expect(bar.shadowRoot!.querySelector('.controls')).toHaveAccessibleName('Window controls');

        await userEvent.click(buttonIn(bar, 'maximize'));
        await waitFor(() => expect(bar.maximized).toBe(true));
        await expect(args.onMaximize).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(buttonIn(bar, 'restore')).toHaveAccessibleName('Restore'));

        await userEvent.dblClick(bar.shadowRoot!.querySelector('.title') as HTMLElement);
        await waitFor(() => expect(bar.maximized).toBe(false));

        await userEvent.click(buttonIn(bar, 'minimize'));
        await expect(args.onMinimize).toHaveBeenCalledTimes(1);

        await userEvent.click(buttonIn(bar, 'close'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        for (const handler of [args.onMinimize, args.onMaximize, args.onClose])
        {
            (handler as ReturnType<typeof fn>).mockClear();
        }
    }
};

export const Mac: Story = {
    decorators: [inWindow],
    name: 'macOS',
    args: { variant: 'mac' }
};

export const WithActions: Story = {
    decorators: [inWindow],
    name: 'With actions',
    args: { actions: true, size: 'xl' },
    parameters: {
        docs: {
            description: { story: 'Content of the `actions` slot sits next to the window controls and stays clickable even though the bar is a drag region.' }
        }
    }
};

export const CustomTitle: Story = {
    decorators: [inWindow],
    name: 'Custom title',
    args: { variant: 'mac' },
    parameters: {
        docs: {
            description: { story: 'Content of the default slot replaces `heading`, e.g. a title with a status.' }
        }
    },
    render: (a) => html`
        <onyks-window-bar variant=${a.variant} size=${a.size} ?inactive=${a.inactive}>
            <span>report.pdf <span style="opacity: 0.6; font-weight: 400;">— Edited</span></span>
        </onyks-window-bar>
    `
};

export const Inactive: Story = {
    parameters: {
        controls: { include: ['heading', 'size'] },
        docs: { source: { transform: prettySource } }
    },
    decorators: [(story) => html`<div style="display: grid; gap: 16px;">${story()}</div>`],
    render: (a) => html`
        ${renderBar({ ...a, inactive: true })}
        ${renderBar({ ...a, inactive: true, variant: 'mac' })}
    `
};

export const Translated: Story = {
    decorators: [inWindow],
    name: 'Translated labels',
    args: {
        heading: 'Bez tytułu — Edytor ONYKS',
        labels: { minimize: 'Minimalizuj', maximize: 'Maksymalizuj', restore: 'Przywróć', close: 'Zamknij', controls: 'Sterowanie oknem' }
    },
    parameters: {
        docs: {
            description: { story: 'Set `labels` to translate the names screen readers read and the tooltips show.' },
            source: {
                transform: (code: string, { args }: { args: BarArgs }) => withScript(code, [
                    'const bar = document.querySelector(\'onyks-window-bar\');',
                    '',
                    `bar.labels = ${jsValue(args.labels)};`
                ])
            }
        }
    },
    play: async ({ canvasElement }) =>
    {
        const bar = barIn(canvasElement);
        await expect(bar.shadowRoot!.querySelector('.controls')).toHaveAccessibleName('Sterowanie oknem');
        await waitFor(() => expect(buttonIn(bar, 'close')).toHaveAccessibleName('Zamknij'));
        await expect(buttonIn(bar, 'close')).toHaveAttribute('title', 'Zamknij');
    }
};

export const ControlledMaximize: Story = {
    decorators: [inWindow],
    name: 'Controlled maximize',
    args: {
        onMaximize: fn((e: Event) => e.preventDefault())
    },
    parameters: {
        docs: {
            description: { story: 'Call `e.preventDefault()` in `window-maximize` to keep `maximized` under your control, e.g. to set it only after the real window changed its state.' },
            source: {
                transform: (code: string) => withScript(code, [
                    'const bar = document.querySelector(\'onyks-window-bar\');',
                    '',
                    'bar.addEventListener(\'window-maximize\', async (e) =>',
                    '{',
                    '    e.preventDefault();',
                    '    await (e.detail.maximized ? appWindow.maximize() : appWindow.unmaximize());',
                    '    bar.maximized = await appWindow.isMaximized();',
                    '});'
                ])
            }
        }
    },
    play: async ({ canvasElement, args }) =>
    {
        const bar = barIn(canvasElement);
        await userEvent.click(buttonIn(bar, 'maximize'));
        await expect(args.onMaximize).toHaveBeenCalledTimes(1);
        await expect(bar.maximized).toBe(false);
        (args.onMaximize as ReturnType<typeof fn>).mockClear();
    }
};

export const Buttons: Story = {
    name: 'Standalone buttons',
    parameters: {
        controls: { include: ['size'] },
        docs: {
            description: { story: '`<onyks-window-button>` on its own, e.g. a close button of a custom panel. Listen to the normal `click` event; `label` changes its name.' },
            source: { transform: prettySource }
        }
    },
    render: (a) => html`
        <div style="display: grid; gap: 16px; justify-items: start;">
            <div style="display: flex; background: var(--onyks-surface-1); color: var(--onyks-on-surface-1);">
                ${['minimize', 'maximize', 'restore', 'close'].map((type) => html`<onyks-window-button type=${type} size=${a.size}></onyks-window-button>`)}
            </div>
            <div style="display: flex; gap: 8px; padding: 8px 12px; background: var(--onyks-surface-1);">
                ${['close', 'minimize', 'maximize'].map((type) => html`<onyks-window-button type=${type} variant="mac" size=${a.size}></onyks-window-button>`)}
            </div>
        </div>
    `
};
