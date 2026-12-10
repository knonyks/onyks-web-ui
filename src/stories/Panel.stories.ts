import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';

type PanelArgs = {
    padding: string;
    radius: string;
    side: string;
    variant: string;
    elevation: number;
};

const SPACING = ['none', 's', 'm', 'l', 'xl'];

const attrs = (a: PanelArgs) => [
    a.variant !== 'default' ? `variant="${a.variant}"` : '',
    a.padding !== 'm' ? `padding="${a.padding}"` : '',
    a.radius !== 'm' ? `radius="${a.radius}"` : '',
    a.side !== 'none' ? `side="${a.side}"` : '',
    a.elevation ? `elevation="${a.elevation}"` : ''
].filter(Boolean).join(' ');

const open = (a: PanelArgs, extra = '') =>
{
    const all = [attrs(a), extra].filter(Boolean).join(' ');
    return `<onyks-panel${all ? ' ' + all : ''}>`;
};

const meta: Meta<PanelArgs> = {
    title: 'ONYKS WebUI/Panel',
    component: 'onyks-panel',
    tags: ['autodocs'],
    argTypes: {
        variant: { description: '`default` (surface + border), `outline` (border only), `filled` (second surface), `ghost` (nothing).', control: { type: 'inline-radio' }, options: ['default', 'outline', 'filled', 'ghost'], table: { category: 'properties' } },
        padding: { description: 'Inner spacing.', control: { type: 'inline-radio' }, options: SPACING, table: { category: 'properties' } },
        radius: { description: 'Corner radius.', control: { type: 'inline-radio' }, options: SPACING, table: { category: 'properties' } },
        side: { description: 'The panel sits on this side of a neighbour it touches; the corners facing it become square (e.g. `left` for a sidebar left of the content).', control: { type: 'inline-radio' }, options: ['none', 'left', 'right', 'top', 'bottom'], table: { category: 'properties' } },
        elevation: { description: 'Shadow depth 0–3.', control: { type: 'inline-radio' }, options: [0, 1, 2, 3], table: { category: 'properties' } }
    },
    args: {
        padding: 'm',
        radius: 'm',
        side: 'none',
        variant: 'default',
        elevation: 0
    },
    parameters: {
        docs: {
            description: {
                component: 'A surface for grouping content. Optional `header` and `footer` slots appear with dividers. Add `scrollable` and a height to scroll long content.'
            }
        }
    }
};

export default meta;
type Story = StoryObj<PanelArgs>;

export const Base: Story = {
    render: (a) => html`
        <onyks-panel padding=${a.padding} radius=${a.radius} side=${a.side} variant=${a.variant} elevation=${a.elevation} style="max-width: 420px;">
            A panel groups related content on its own surface.
        </onyks-panel>
    `,
    parameters: {
        docs: {
            source: {
                transform: (_c: string, ctx: { args: PanelArgs }) => `${open(ctx.args)}\n    A panel groups related content on its own surface.\n</onyks-panel>`
            }
        }
    }
};

export const WithHeaderAndFooter: Story = {
    name: 'With header and footer',
    args: { elevation: 1 },
    render: (a) => html`
        <onyks-panel padding=${a.padding} radius=${a.radius} side=${a.side} variant=${a.variant} elevation=${a.elevation} style="max-width: 420px;">
            <span slot="header">Notifications</span>
            Choose which e-mails you want to receive about activity in your projects.
            <onyks-button slot="footer" variant="ghost" background="gray" size="s">Cancel</onyks-button>
            <onyks-button slot="footer" size="s">Save</onyks-button>
        </onyks-panel>
    `,
    parameters: {
        docs: {
            source: {
                transform: (_c: string, ctx: { args: PanelArgs }) => [
                    open(ctx.args),
                    '    <span slot="header">Notifications</span>',
                    '    Choose which e-mails you want to receive about activity in your projects.',
                    '    <onyks-button slot="footer" variant="ghost" background="gray" size="s">Cancel</onyks-button>',
                    '    <onyks-button slot="footer" size="s">Save</onyks-button>',
                    '</onyks-panel>'
                ].join('\n')
            }
        }
    }
};

export const Variants: Story = {
    parameters: { controls: { include: ['padding', 'radius'] } },
    render: (a) => html`
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px;">
            ${['default', 'outline', 'filled', 'ghost'].map((variant) => html`
                <onyks-panel variant=${variant} padding=${a.padding} radius=${a.radius}>
                    <span slot="header">${variant}</span>
                    Content
                </onyks-panel>
            `)}
            ${[1, 2, 3].map((elevation) => html`
                <onyks-panel elevation=${elevation} padding=${a.padding} radius=${a.radius}>
                    <span slot="header">elevation ${elevation}</span>
                    Content
                </onyks-panel>
            `)}
        </div>
    `
};

export const Sidebar: Story = {
    name: 'Attached sides (sidebar layout)',
    parameters: {
        controls: { disable: true },
        docs: {
            source: {
                code: [
                    '<div style="display: flex; height: 240px;">',
                    '    <onyks-panel side="left" scrollable style="width: 200px;">Sidebar</onyks-panel>',
                    '    <onyks-panel side="right" variant="filled" style="flex: 1;">Content</onyks-panel>',
                    '</div>'
                ].join('\n')
            }
        }
    },
    render: () => html`
        <div style="display: flex; height: 240px;">
            <onyks-panel side="left" scrollable style="width: 200px;">
                <span slot="header">Sidebar</span>
                ${Array.from({ length: 12 }, (_, i) => html`<div style="padding: 4px 0;">Item ${i + 1}</div>`)}
            </onyks-panel>
            <onyks-panel side="right" variant="filled" style="flex: 1;">
                <span slot="header">Content</span>
                The sidebar on the left scrolls on its own; both panels have square corners where they touch.
            </onyks-panel>
        </div>
    `
};
