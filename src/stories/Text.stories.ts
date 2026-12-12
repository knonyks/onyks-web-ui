import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { OnyksSchemas } from '../utils/schemas';

type TextArgs = {
    text: string;
    size: string;
    color: string;
    weight: string;
    italic: boolean;
    muted: boolean;
    truncate: boolean;
    lines: number;
};

const LOREM = 'Onyks is a set of web components for building fast, accessible interfaces. Every component works in plain HTML and in any framework, and follows the theme you pick with CSS variables.';

const meta: Meta<TextArgs> = {
    title: 'ONYKS WebUI/Text',
    component: 'onyks-text',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-text
            size=${a.size}
            color=${a.color}
            weight=${a.weight}
            ?italic=${a.italic}
            ?muted=${a.muted}
            ?truncate=${a.truncate}
            lines=${a.lines}
        >${a.text}</onyks-text>
    `,
    argTypes: {
        text: { description: 'The text (default slot).', control: 'text', table: { category: 'slots' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.textSize, table: { category: 'properties' } },
        color: { description: '`none` inherits the colour.', control: { type: 'select' }, options: OnyksSchemas.color, table: { category: 'properties' } },
        weight: { control: { type: 'select' }, options: ['light', 'normal', 'medium', 'semibold', 'bold'], table: { category: 'properties' } },
        italic: { control: 'boolean', table: { category: 'properties' } },
        muted: { description: 'Less prominent, for secondary text.', control: 'boolean', table: { category: 'properties' } },
        truncate: { description: 'One line, cut with an ellipsis.', control: 'boolean', table: { category: 'properties' } },
        lines: { description: 'Show at most this many lines, then an ellipsis. `0` – no limit.', control: { type: 'number', min: 0 }, table: { category: 'properties' } }
    },
    args: {
        text: 'The quick brown fox jumps over the lazy dog.',
        size: 'm',
        color: 'none',
        weight: 'normal',
        italic: false,
        muted: false,
        truncate: false,
        lines: 0
    },
    parameters: {
        docs: {
            description: {
                component: 'Text in the theme font, with a size, colour and weight. Inline by default, so it can be used inside a sentence.'
            }
        }
    }
};

export default meta;
type Story = StoryObj<TextArgs>;

export const Base: Story = {};

export const Sizes: Story = {
    parameters: { controls: { include: ['color', 'weight'] } },
    render: (a) => html`
        <div style="display: grid; gap: 8px;">
            ${OnyksSchemas.textSize.map((size) => html`
                <div><onyks-text size=${size} color=${a.color} weight=${a.weight}>Size ${size}</onyks-text></div>
            `)}
        </div>
    `
};

export const Weights: Story = {
    parameters: { controls: { include: ['size', 'color'] } },
    args: { size: 'l' },
    render: (a) => html`
        <div style="display: grid; gap: 8px;">
            ${['light', 'normal', 'medium', 'semibold', 'bold'].map((weight) => html`
                <div><onyks-text size=${a.size} color=${a.color} weight=${weight}>Weight ${weight}</onyks-text></div>
            `)}
        </div>
    `
};

export const Colors: Story = {
    parameters: { controls: { include: ['size', 'weight'] } },
    args: { weight: 'medium' },
    render: (a) => html`
        <div style="display: flex; flex-wrap: wrap; gap: 12px;">
            ${OnyksSchemas.color.map((color) => html`
                <onyks-text size=${a.size} weight=${a.weight} color=${color}>${color}</onyks-text>
            `)}
        </div>
    `
};

export const InSentence: Story = {
    name: 'Inside a sentence',
    parameters: { controls: { disable: true } },
    render: () => html`
        <p style="font-family: var(--onyks-font); color: var(--onyks-on-surface);">
            Your order is <onyks-text color="success" weight="bold">paid</onyks-text> and will be shipped
            <onyks-text italic>tomorrow</onyks-text>. <onyks-text muted size="s">(Order #10482)</onyks-text>
        </p>
    `
};

export const Truncate: Story = {
    name: 'Truncate and line clamp',
    parameters: { controls: { include: ['size'] } },
    render: (a) => html`
        <div style="display: grid; gap: 16px; width: 320px;">
            <onyks-text size=${a.size} truncate>${LOREM}</onyks-text>
            <onyks-text size=${a.size} lines="2">${LOREM}</onyks-text>
        </div>
    `
};
