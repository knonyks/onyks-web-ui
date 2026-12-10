import { html, nothing } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksAlert } from '../components/alert';

type AlertArgs = {
    text: string;
    heading: string;
    type: string;
    variant: string;
    size: string;
    closable: boolean;
    onClose: (e: Event) => void;
};

const attrs = (a: AlertArgs) => [
    `type="${a.type}"`,
    a.variant !== 'soft' ? `variant="${a.variant}"` : '',
    a.size !== 'm' ? `size="${a.size}"` : '',
    a.heading ? `heading="${a.heading}"` : '',
    a.closable ? 'closable' : ''
].filter(Boolean).join(' ');

const meta: Meta<AlertArgs> = {
    title: 'ONYKS WebUI/Alert',
    component: 'onyks-alert',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-alert
            type=${a.type}
            variant=${a.variant}
            size=${a.size}
            heading=${a.heading || nothing}
            ?closable=${a.closable}
            @close=${a.onClose}
        >${a.text}</onyks-alert>
    `,
    argTypes: {
        text: { description: 'The message (default slot).', control: 'text', table: { category: 'slots' } },
        heading: { description: 'Bold first line. Use the `heading` slot for rich content.', control: 'text', table: { category: 'properties' } },
        type: { description: '`info`, `success`, `warning` or `error`. Errors and warnings are announced to screen readers immediately (`role="alert"`), the others politely (`role="status"`).', control: { type: 'inline-radio' }, options: ['info', 'success', 'warning', 'error'], table: { category: 'properties' } },
        variant: { description: '`soft` (tinted, default), `solid` (filled) or `outline`.', control: { type: 'inline-radio' }, options: ['soft', 'solid', 'outline'], table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        closable: { description: 'Shows a close button. Clicking it hides the alert unless `close` is prevented.', control: 'boolean', table: { category: 'properties' } },
        onClose: { name: 'close', description: 'The close button was clicked. Cancelable.', table: { category: 'events' } }
    },
    args: {
        text: 'Your profile has been updated.',
        heading: '',
        type: 'info',
        variant: 'soft',
        size: 'm',
        closable: false,
        onClose: fn()
    },
    parameters: {
        docs: {
            description: {
                component: 'A message box for feedback. Slots: default (message), `heading`, `icon` (custom icon) and `actions` (buttons under the message). Use `icon="none"` to hide the icon.'
            },
            source: {
                transform: (_code: string, ctx: { args: AlertArgs }) => `<onyks-alert ${attrs(ctx.args)}>${ctx.args.text}</onyks-alert>`
            }
        }
    }
};

export default meta;
type Story = StoryObj<AlertArgs>;

export const Info: Story = {};

export const Success: Story = {
    args: { type: 'success', text: 'The file was uploaded successfully.' }
};

export const Warning: Story = {
    args: { type: 'warning', text: 'Your session expires in 5 minutes.' }
};

export const Error: Story = {
    args: { type: 'error', text: 'We couldn\'t save your changes. Check your connection and try again.' }
};

export const AllTypes: Story = {
    name: 'All types and variants',
    parameters: {
        controls: { include: ['size'] },
        docs: { source: { code: ['<onyks-alert type="info">…</onyks-alert>', '<onyks-alert type="success" variant="solid">…</onyks-alert>', '<onyks-alert type="warning" variant="outline">…</onyks-alert>'].join('\n') } }
    },
    render: (a) => html`
        <div style="display: grid; gap: 12px;">
            ${['soft', 'solid', 'outline'].map((variant) => html`
                <div style="display: grid; gap: 8px;">
                    ${(['info', 'success', 'warning', 'error'] as const).map((type) => html`
                        <onyks-alert type=${type} variant=${variant} size=${a.size}>${variant} · ${type}</onyks-alert>
                    `)}
                </div>
            `)}
        </div>
    `
};

export const WithHeadingAndActions: Story = {
    name: 'With heading and actions',
    args: { type: 'warning', heading: 'Unsaved changes', text: 'You have unsaved changes in 3 files. Save them before leaving this page.', closable: true },
    parameters: {
        docs: {
            source: {
                transform: (_code: string, ctx: { args: AlertArgs }) => [
                    `<onyks-alert ${attrs(ctx.args)}>`,
                    `    ${ctx.args.text}`,
                    '    <onyks-button slot="actions" size="s" background="warning">Save all</onyks-button>',
                    '    <onyks-button slot="actions" size="s" variant="solid" background="gray">Discard</onyks-button>',
                    '</onyks-alert>'
                ].join('\n')
            }
        }
    },
    render: (a) => html`
        <onyks-alert type=${a.type} variant=${a.variant} size=${a.size} heading=${a.heading} ?closable=${a.closable} @close=${a.onClose}>
            ${a.text}
            <onyks-button slot="actions" size="s" background="warning">Save all</onyks-button>
            <onyks-button slot="actions" size="s" variant="solid" background="gray">Discard</onyks-button>
        </onyks-alert>
    `
};

export const Closable: Story = {
    args: { closable: true, type: 'success', text: 'Settings saved.' },
    play: async ({ canvasElement, args }) =>
    {
        const alert = canvasElement.querySelector('onyks-alert') as OnyksAlert;
        const close = alert.shadowRoot!.querySelector('.close') as HTMLButtonElement;
        await expect(close).toHaveAttribute('aria-label', 'Close');

        await userEvent.click(close);
        await expect(args.onClose).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(alert.open).toBe(false));
        await expect(getComputedStyle(alert).display).toBe('none');

        alert.show();
        await waitFor(() => expect(getComputedStyle(alert).display).toBe('block'));
    }
};
