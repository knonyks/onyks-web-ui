import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksHeader } from '../components/header';

type HeaderArgs = {
    text: string;
    size: string;
    color: string;
    align: string;
    underline: boolean;
};

const attrs = (a: HeaderArgs) => [
    a.size !== 'm' ? `size="${a.size}"` : '',
    a.color !== 'none' ? `color="${a.color}"` : '',
    a.align !== 'start' ? `align="${a.align}"` : '',
    a.underline ? 'underline' : ''
].filter(Boolean).join(' ');

const meta: Meta<HeaderArgs> = {
    title: 'ONYKS WebUI/Header',
    component: 'onyks-header',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-header
            size=${a.size}
            color=${a.color}
            align=${a.align}
            ?underline=${a.underline}
        >${a.text}</onyks-header>
    `,
    argTypes: {
        text: { description: 'The heading text (default slot).', control: 'text', table: { category: 'slots' } },
        size: { description: 'Size, and with it the heading level: `4xl` and `3xl` → 1, `2xl` → 2, `xl` → 3, `l` → 4, `m` → 5, `s` → 6.', control: { type: 'select' }, options: OnyksSchemas.textSize, table: { category: 'properties' } },
        color: { description: 'Text colour; `none` inherits it. The underline uses the same colour.', control: { type: 'select' }, options: OnyksSchemas.color, table: { category: 'properties' } },
        align: { control: { type: 'select' }, options: ['start', 'center', 'end'], table: { category: 'properties' } },
        underline: { description: 'Short bar under the heading. Its width can be changed with `--onyks-header-underline-width`.', control: 'boolean', table: { category: 'properties' } }
    },
    args: {
        text: 'Project overview',
        size: 'xl',
        color: 'none',
        align: 'start',
        underline: false
    },
    parameters: {
        docs: {
            description: {
                component: 'A section heading. It is exposed to screen readers like `<h1>`–`<h6>`, and `size` picks the level: bigger heading, higher level.'
            },
            source: {
                transform: (_code: string, ctx: { args: HeaderArgs }) => `<onyks-header ${attrs(ctx.args)}>${ctx.args.text}</onyks-header>`
            }
        }
    }
};

export default meta;
type Story = StoryObj<HeaderArgs>;

export const Base: Story = {
    play: async ({ canvasElement }) =>
    {
        const el = canvasElement.querySelector('onyks-header') as OnyksHeader;
        await expect(el).toHaveRole('heading');
        await expect(el).toHaveAccessibleName('Project overview');
        await expect(el).toHaveAttribute('aria-level', '3');

        el.size = '4xl';
        await el.updateComplete;
        await expect(el).toHaveAttribute('aria-level', '1');
        el.size = 'xl';
        await el.updateComplete;
    }
};

export const Underline: Story = {
    args: { underline: true, color: 'accent' }
};

export const Sizes: Story = {
    parameters: { controls: { include: ['color', 'underline'] } },
    render: (a) => html`
        <div style="display: grid; gap: 16px;">
            ${OnyksSchemas.textSize.map((size) => html`
                <onyks-header size=${size} color=${a.color} ?underline=${a.underline}>Heading ${size}</onyks-header>
            `)}
        </div>
    `
};

export const Alignment: Story = {
    parameters: { controls: { include: ['size', 'color'] } },
    args: { underline: true },
    render: (a) => html`
        <div style="display: grid; gap: 24px;">
            ${['start', 'center', 'end'].map((align) => html`
                <onyks-header size=${a.size} color=${a.color} align=${align} underline>Aligned ${align}</onyks-header>
            `)}
        </div>
    `
};
