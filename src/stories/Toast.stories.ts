import { html } from 'lit';
import type { ArgTypes, Decorator, Meta, StoryContext, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import type { OnyksToastContainer, OnyksToast, OnyksToastOptions, OnyksToastPosition, OnyksToastType } from '../components/toast';
import type { OnyksLoadingBar } from '../components/loading-bar';
import { jsValue, prettySource, withScript } from './source';

type ToastArgs = {
    message: string;
    variant: string;
    heading: string;
    duration: number;
    closable: boolean;
    position: OnyksToastPosition;
    max: number;
    onClose: (e: Event) => void;
};

const TYPES: OnyksToastType[] = ['info', 'success', 'warning', 'error'];

const MESSAGES: Record<OnyksToastType, string> = {
    info: 'A new version is available.',
    success: 'Your changes were saved.',
    warning: 'You are almost out of storage.',
    error: 'The file could not be uploaded.'
};

const containerIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-toast-container') as OnyksToastContainer;
const containerNear = (el: EventTarget | null) => (el as HTMLElement).closest('.toast-demo')!.querySelector('onyks-toast-container')!;

function toastOptions(a: ToastArgs): OnyksToastOptions
{
    const options: OnyksToastOptions = {};

    if (a.heading)
    {
        options.heading = a.heading;
    }

    if (a.variant !== 'soft')
    {
        options.variant = a.variant as OnyksToastOptions['variant'];
    }

    if (a.duration !== 5000)
    {
        options.duration = a.duration;
    }

    if (a.closable)
    {
        options.closable = true;
    }

    return options;
}

const optionsCode = (a: ToastArgs) =>
{
    const rest = jsValue(toastOptions(a));
    return rest === '{}' ? '{ type }' : rest.replace(/^\{ /, '{ type, ');
};

const buttonsScript = (code: string, { args }: StoryContext) =>
{
    const a = args as ToastArgs;

    return withScript(code, [
        'const container = document.querySelector(\'onyks-toast-container\');',
        a.message ? `const message = ${jsValue(a.message)};` : `const messages = ${jsValue(MESSAGES)};`,
        '',
        'document.querySelectorAll(\'onyks-button[data-type]\').forEach((button) =>',
        '{',
        '    button.addEventListener(\'click\', () =>',
        '    {',
        '        const type = button.dataset.type;',
        `        const toast = container.show(${a.message ? 'message' : 'messages[type]'}, ${optionsCode(a)});`,
        '',
        '        toast.addEventListener(\'close\', () => console.log(\'close\', type));',
        '    });',
        '});'
    ]);
};

const showToast = (e: Event, a: ToastArgs) =>
{
    const type = (e.currentTarget as HTMLElement).dataset.type as OnyksToastType;
    const toast = containerNear(e.currentTarget).show(a.message || MESSAGES[type], { type, ...toastOptions(a) });

    toast.addEventListener('close', (event) =>
    {
        // eslint-disable-next-line no-console
        console.log('close', type);
        a.onClose(event);
    });
};

const demoBox: Decorator<ToastArgs> = (story) => html`
    <style>
        .toast-demo { position: relative; display: flex; flex-wrap: wrap; align-content: start; gap: 8px; height: 420px; padding: 16px; box-sizing: border-box; overflow: hidden; border: 1px dashed var(--onyks-surface-1-border); border-radius: var(--onyks-radius-md); }
        .toast-demo onyks-toast-container { position: absolute; }
    </style>
    <div class="toast-demo">${story()}</div>
`;

// attributes, slots, methods and events of the elements used inside, shown in the table of the main element
const TOAST_PARTS: ArgTypes = {
    toast_type: { name: 'type', description: '`info` (default), `success`, `warning` or `error`.', control: false, table: { category: '<onyks-toast>', type: { summary: 'attribute' } } },
    toast_variant: { name: 'variant', description: '`soft` (default), `solid` or `outline`.', control: false, table: { category: '<onyks-toast>', type: { summary: 'attribute' } } },
    toast_heading: { name: 'heading', description: 'Bold title above the text.', control: false, table: { category: '<onyks-toast>', type: { summary: 'attribute' } } },
    toast_duration: { name: 'duration', description: 'Milliseconds until the toast closes by itself (default `5000`); `0` – it stays until closed.', control: false, table: { category: '<onyks-toast>', type: { summary: 'attribute' } } },
    toast_closable: { name: 'closable', description: 'Shows a close button.', control: false, table: { category: '<onyks-toast>', type: { summary: 'attribute' } } },
    toast_close_label: { name: 'close-label', description: 'Name of the close button for screen readers. Default: `Close`.', control: false, table: { category: '<onyks-toast>', type: { summary: 'attribute' } } },
    toast_slot: { name: '(default)', description: 'The message.', control: false, table: { category: '<onyks-toast>', type: { summary: 'slot' } } },
    toast_actions: { name: 'actions', description: 'Buttons shown next to the message, e.g. `Undo`.', control: false, table: { category: '<onyks-toast>', type: { summary: 'slot' } } },
    toast_close: { name: 'close()', description: 'Closes the toast with an animation and removes it from the page.', control: false, table: { category: '<onyks-toast>', type: { summary: 'method' } } }
};

const meta: Meta<ToastArgs> = {
    title: 'ONYKS WebUI/Toast',
    component: 'onyks-toast-container',
    tags: ['autodocs'],
    decorators: [demoBox],
    render: (a) => html`
        ${TYPES.map((type) => html`<onyks-button variant="outline" data-type=${type} @click=${(e: Event) => showToast(e, a)}>Show ${type}</onyks-button>`)}
        <onyks-toast-container position=${a.position} max=${a.max}></onyks-toast-container>
    `,
    argTypes: {
        message: { description: 'Text of the toast. Empty – an example text for each type.', control: 'text', table: { category: 'toast options' } },
        variant: { control: { type: 'select' }, options: ['soft', 'solid', 'outline'], table: { category: 'toast options' } },
        heading: { description: 'Bold title above the text.', control: 'text', table: { category: 'toast options' } },
        duration: { description: 'Milliseconds until the toast closes by itself. `0` – it stays until closed. The time stops while the pointer is over the toast or it has focus.', control: { type: 'number', min: 0, step: 1000 }, table: { category: 'toast options' } },
        closable: { description: 'Shows a close button.', control: 'boolean', table: { category: 'toast options' } },
        position: { description: 'Corner of the window the toasts appear in.', control: { type: 'select' }, options: ['top-start', 'top-center', 'top-end', 'bottom-start', 'bottom-center', 'bottom-end'], table: { category: 'properties' } },
        max: { description: 'Most toasts shown at once; the oldest close first.', control: { type: 'number', min: 1 }, table: { category: 'properties' } },
        onClose: { name: 'close', description: 'Sent by `<onyks-toast>` when it has closed and is removed from the page.', table: { category: 'events' } },
        ...TOAST_PARTS
    },
    args: {
        message: '',
        variant: 'soft',
        heading: '',
        duration: 5000,
        closable: true,
        position: 'bottom-end',
        max: 5,
        onClose: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
Short messages that appear in a corner of the window and close by themselves.

Put one \`<onyks-toast-container>\` on the page and show toasts from JavaScript:

\`\`\`js
import { OnyksToastContainer } from 'onyks-web-ui';

OnyksToastContainer.success('Your changes were saved.');
OnyksToastContainer.error('The file could not be uploaded.', { heading: 'Upload failed', duration: 0 });
\`\`\`

\`show(message, options)\`, \`info()\`, \`success()\`, \`warning()\` and \`error()\` return the new \`<onyks-toast>\`; call \`toast.close()\` to close it earlier.
The static functions use the first container on the page; without one, a container is added at the bottom-right corner.
With several containers, call \`show()\` on the one you want, as in the examples below. The message can be text or a Lit \`html\` template.

The container is a live region, so screen readers read new toasts. The time stops while the pointer is over a toast or it has focus.
`
            },
            source: {
                excludeDecorators: true,
                transform: buttonsScript
            }
        }
    }
};

export default meta;
type Story = StoryObj<ToastArgs>;

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const container = containerIn(canvasElement);
        await expect(container).toHaveRole('region');
        await expect(container).toHaveAccessibleName('Notifications');

        await userEvent.click(canvasElement.querySelector('onyks-button[data-type="success"]')!);
        await waitFor(() => expect(container.toasts).toHaveLength(1));

        const toast = container.toasts[0];
        await expect(toast).toHaveTextContent('Your changes were saved.');

        const close = toast.shadowRoot!.querySelector('onyks-alert')!.shadowRoot!.querySelector('button')!;
        await expect(close).toHaveAccessibleName('Close');
        await userEvent.click(close);
        await waitFor(() => expect(container.toasts).toHaveLength(0));
        await expect(args.onClose).toHaveBeenCalledTimes(1);
        (args.onClose as ReturnType<typeof fn>).mockClear();
    }
};

export const WithHeading: Story = {
    name: 'With a heading',
    args: { heading: 'Heads up', variant: 'solid' }
};

export const Persistent: Story = {
    name: 'Staying open',
    args: { duration: 0 },
    parameters: { docs: { description: { story: 'With `duration: 0` a toast stays until the user closes it, or until your code calls `toast.close()`.' } } }
};

export const Limit: Story = {
    name: 'Limit of toasts',
    args: { max: 3 },
    parameters: { docs: { description: { story: 'With `max="3"` at most three toasts are shown; a new one closes the oldest. Click a few buttons quickly to see it.' } } },
    play: async ({ canvasElement }) =>
    {
        const container = containerIn(canvasElement);

        for (let i = 1; i <= 4; i++)
        {
            container.show(`Message ${i}`);
        }

        await waitFor(() => expect(container.toasts.map((t) => t.textContent)).toEqual(['Message 2', 'Message 3', 'Message 4']));
        container.clear();
    }
};

export const Progress: Story = {
    name: 'With progress and actions',
    parameters: {
        controls: { include: ['position'] },
        docs: {
            description: { story: 'The message can be a Lit `html` template with any content: here a loading bar that closes the toast when it is full, and a button in the `actions` slot. The progress is simulated with a timer; in an app, set `bar.value` from the real upload.' },
            source: {
                transform: (code: string) => withScript(code, [
                    'import { html } from \'lit\';',
                    '',
                    'const container = document.querySelector(\'onyks-toast-container\');',
                    '',
                    'document.querySelector(\'#upload\').addEventListener(\'click\', () =>',
                    '{',
                    '    const toast = container.show(html`',
                    '            Uploading report.pdf…',
                    '            <onyks-loading-bar value="0" style="margin-top: 8px;"></onyks-loading-bar>',
                    '            <onyks-button slot="actions" size="s" variant="outline">Cancel</onyks-button>',
                    '        `, { duration: 0 });',
                    '',
                    '    const bar = toast.querySelector(\'onyks-loading-bar\');',
                    '    const timer = setInterval(() => (bar.value += 10), 400);',
                    '',
                    '    toast.querySelector(\'onyks-button\').addEventListener(\'click\', () => toast.close());',
                    '    bar.addEventListener(\'complete\', () => toast.close());',
                    '    toast.addEventListener(\'close\', () => clearInterval(timer));',
                    '});'
                ])
            }
        }
    },
    render: (a) => html`
        <onyks-button
            id="upload"
            @click=${(e: Event) =>
            {
                const toast: OnyksToast = containerNear(e.currentTarget).show(html`
                    Uploading report.pdf…
                    <onyks-loading-bar value="0" style="margin-top: 8px;"></onyks-loading-bar>
                    <onyks-button slot="actions" size="s" variant="outline">Cancel</onyks-button>
                `, { duration: 0 });

                const bar = toast.querySelector('onyks-loading-bar') as OnyksLoadingBar;
                const timer = setInterval(() => (bar.value += 10), 400);

                toast.querySelector('onyks-button')!.addEventListener('click', () => toast.close());
                bar.addEventListener('complete', () => toast.close());
                toast.addEventListener('close', () => clearInterval(timer));
            }}
        >Upload a file</onyks-button>
        <onyks-toast-container position=${a.position}></onyks-toast-container>
    `
};

export const InHtml: Story = {
    name: 'Written in HTML',
    parameters: {
        controls: { include: ['position'] },
        docs: {
            description: { story: 'Toasts can also be written in HTML, e.g. a message rendered by the server. Each `<onyks-toast>` takes the same options as attributes.' },
            source: { transform: prettySource }
        }
    },
    render: (a) => html`
        <onyks-toast-container position=${a.position}>
            <onyks-toast type="success" heading="Payment received" duration="0" closable>Order #10482 is paid and will ship tomorrow.</onyks-toast>
            <onyks-toast type="warning" duration="0" closable>Your session ends in 5 minutes.</onyks-toast>
        </onyks-toast-container>
    `
};

export const Positions: Story = {
    args: { position: 'top-center' },
    parameters: {
        controls: { include: ['position'] },
        docs: { source: { transform: prettySource } }
    },
    render: (a) => html`
        <onyks-toast-container position=${a.position}>
            <onyks-toast duration="0">Position: ${a.position}</onyks-toast>
        </onyks-toast-container>
    `
};
