import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksLoader } from '../components/loader';

type LoaderArgs = {
    loading: boolean;
    size: string;
    label: string;
    text: string;
    delay: number;
};

const attrs = (a: LoaderArgs) => [
    a.loading ? 'loading' : '',
    a.size !== 'm' ? `size="${a.size}"` : '',
    a.label !== 'Loading' ? `label="${a.label}"` : '',
    a.delay ? `delay="${a.delay}"` : ''
].filter(Boolean).join(' ');

const content = html`
    <onyks-container type="grid" cols="2" gap="m">
        <onyks-card heading="Revenue">Monthly revenue grew by 12% compared to last month.</onyks-card>
        <onyks-card heading="Users">There are 1 204 active users this week.</onyks-card>
    </onyks-container>
`;

const meta: Meta<LoaderArgs> = {
    title: 'ONYKS WebUI/Loader',
    component: 'onyks-loader',
    tags: ['autodocs'],
    render: (a) => html`
        <div style="position: relative; padding: 16px;">
            <onyks-loader ?loading=${a.loading} size=${a.size} label=${a.label} delay=${a.delay}>${a.text}</onyks-loader>
            ${content}
        </div>
    `,
    argTypes: {
        loading: { description: 'Shows the overlay.', control: 'boolean', table: { category: 'properties' } },
        size: { description: 'Spinner size.', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        label: { description: 'Announced to screen readers while loading.', control: 'text', table: { category: 'properties' } },
        text: { description: 'Optional visible text under the spinner (default slot).', control: 'text', table: { category: 'slots' } },
        delay: { description: 'Milliseconds to wait before showing the overlay, so fast loads do not flash it.', control: 'number', table: { category: 'properties' } }
    },
    args: {
        loading: true,
        size: 'm',
        label: 'Loading',
        text: '',
        delay: 0
    },
    parameters: {
        docs: {
            description: {
                component: `
A loading overlay with a spinner. It covers its **parent**, which needs \`position: relative\` (or any other positioning); with \`full-page\` it covers the whole window and blocks page scrolling.
While loading, the parent gets \`aria-busy="true"\` and the \`label\` is announced. \`reset-scroll\` scrolls the window (or the \`scroll-container\` selector) to the top when loading ends.
The spinner colour can be changed with \`--onyks-loader-color\`.
`
            },
            source: {
                transform: (_code: string, ctx: { args: LoaderArgs }) => [
                    '<div style="position: relative;">',
                    `    <onyks-loader ${attrs(ctx.args)}>${ctx.args.text}</onyks-loader>`,
                    '    <!-- content -->',
                    '</div>'
                ].join('\n')
            }
        }
    }
};

export default meta;
type Story = StoryObj<LoaderArgs>;

export const Base: Story = {
    play: async ({ canvasElement }) =>
    {
        const el = canvasElement.querySelector('onyks-loader') as OnyksLoader;
        await expect(el.parentElement).toHaveAttribute('aria-busy', 'true');
        await waitFor(() => expect(el.shadowRoot!.querySelector('[role="status"]')).toHaveTextContent('Loading'));
    }
};

export const WithText: Story = {
    name: 'With text',
    args: { text: 'Loading reports…', size: 'l' }
};

export const Sizes: Story = {
    parameters: { controls: { disable: true } },
    render: () => html`
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;">
            ${OnyksSchemas.size.map((size) => html`
                <div style="position: relative; height: 120px; border: 1px solid var(--onyks-surface-1-border); border-radius: 8px;">
                    <onyks-loader loading size=${size}>${size}</onyks-loader>
                </div>
            `)}
        </div>
    `
};

const simulate = (loader: OnyksLoader, ms = 2000) =>
{
    loader.loading = true;
    setTimeout(() => (loader.loading = false), ms);
};

export const Interactive: Story = {
    parameters: {
        controls: { include: ['size', 'delay'] },
        docs: {
            description: { story: 'Click the button to load for two seconds.' },
            source: {
                code: [
                    '<div style="position: relative;">',
                    '    <onyks-loader id="loader"></onyks-loader>',
                    '    <!-- content -->',
                    '</div>',
                    '',
                    '<script>',
                    '    const loader = document.querySelector(\'#loader\');',
                    '    loader.loading = true;',
                    '    await loadData();',
                    '    loader.loading = false;',
                    '</script>'
                ].join('\n')
            }
        }
    },
    args: { loading: false },
    render: (a) => html`
        <div style="display: grid; gap: 12px; justify-items: start;">
            <onyks-button
                size="s"
                @click=${(e: Event) => simulate((e.target as HTMLElement).parentElement!.querySelector('onyks-loader')!)}
            >Reload data</onyks-button>
            <div style="position: relative; padding: 16px; justify-self: stretch;">
                <onyks-loader size=${a.size} delay=${a.delay}></onyks-loader>
                ${content}
            </div>
        </div>
    `,
    play: async ({ canvasElement }) =>
    {
        const el = canvasElement.querySelector('onyks-loader') as OnyksLoader;
        await expect(el.parentElement).not.toHaveAttribute('aria-busy');

        el.loading = true;
        await el.updateComplete;
        await expect(el.parentElement).toHaveAttribute('aria-busy', 'true');

        el.loading = false;
        await el.updateComplete;
        await expect(el.parentElement).not.toHaveAttribute('aria-busy');
    }
};

export const FullPage: Story = {
    name: 'Full page',
    parameters: {
        controls: { include: ['size', 'text'] },
        docs: {
            description: { story: 'Covers the whole window for two seconds and blocks scrolling.' },
            source: { code: '<onyks-loader full-page loading>Signing in…</onyks-loader>' }
        }
    },
    args: { loading: false, text: 'Signing in…' },
    render: (a) => html`
        <onyks-button
            size="s"
            @click=${(e: Event) => simulate((e.target as HTMLElement).nextElementSibling as OnyksLoader)}
        >Show for 2 seconds</onyks-button>
        <onyks-loader full-page size=${a.size}>${a.text}</onyks-loader>
    `,
    play: async ({ canvasElement }) =>
    {
        const el = canvasElement.querySelector('onyks-loader') as OnyksLoader;
        await userEvent.click(canvasElement.querySelector('onyks-button')!);
        await waitFor(() => expect(document.documentElement.style.overflow).toBe('hidden'));
        el.loading = false;
        await waitFor(() => expect(document.documentElement.style.overflow).toBe(''));
    }
};
