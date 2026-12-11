import { html, nothing } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksCard } from '../components/card';

type CardArgs = {
    heading: string;
    subheading: string;
    'heading-size': string;
    size: string;
    variant: string;
    orientation: string;
    padding: string;
    gap: string;
    elevation: number;
    animated: boolean;
    href: string;
};

const SPACING = ['none', 's', 'm', 'l', 'xl'];
const IMAGE = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=70';
const TEXT = 'A quiet valley at sunrise. Cards group related content and actions about a single subject.';

const attrs = (a: Partial<CardArgs>) => [
    a.heading ? `heading="${a.heading}"` : '',
    a.subheading ? `subheading="${a.subheading}"` : '',
    a['heading-size'] && a['heading-size'] !== 'm' ? `heading-size="${a['heading-size']}"` : '',
    a.size && a.size !== 'm' ? `size="${a.size}"` : '',
    a.variant && a.variant !== 'default' ? `variant="${a.variant}"` : '',
    a.orientation && a.orientation !== 'vertical' ? `orientation="${a.orientation}"` : '',
    a.padding && a.padding !== 'm' ? `padding="${a.padding}"` : '',
    a.gap && a.gap !== 'm' ? `gap="${a.gap}"` : '',
    a.elevation ? `elevation="${a.elevation}"` : '',
    a.animated ? 'animated' : '',
    a.href ? `href="${a.href}"` : ''
].filter(Boolean).join(' ');

const meta: Meta<CardArgs> = {
    title: 'ONYKS WebUI/Card',
    component: 'onyks-card',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-card
            style="max-width: 360px;"
            heading=${a.heading || nothing}
            subheading=${a.subheading || nothing}
            heading-size=${a['heading-size']}
            size=${a.size}
            variant=${a.variant}
            orientation=${a.orientation}
            padding=${a.padding}
            gap=${a.gap}
            elevation=${a.elevation}
            ?animated=${a.animated}
            href=${a.href || nothing}
        >${TEXT}</onyks-card>
    `,
    argTypes: {
        heading: { description: 'Card heading. For custom markup use the `header` slot.', control: 'text', table: { category: 'properties' } },
        subheading: { description: 'Smaller text under the heading.', control: 'text', table: { category: 'properties' } },
        'heading-size': { control: { type: 'select' }, options: OnyksSchemas.textSize, table: { category: 'properties' } },
        size: { description: 'Text size of the content.', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        variant: { description: '`default` (surface + border), `outline` (border only) or `filled` (no border).', control: { type: 'select' }, options: ['default', 'outline', 'filled'], table: { category: 'properties' } },
        orientation: { description: '`horizontal` puts the media on the left.', control: { type: 'select' }, options: ['vertical', 'horizontal'], table: { category: 'properties' } },
        padding: { control: { type: 'select' }, options: SPACING, table: { category: 'properties' } },
        gap: { description: 'Space between header, content and footer.', control: { type: 'select' }, options: SPACING, table: { category: 'properties' } },
        elevation: { description: 'Shadow depth, `0`–`3`.', control: { type: 'select' }, options: [0, 1, 2, 3], table: { category: 'properties' } },
        animated: { description: 'Lift the card on hover.', control: 'boolean', table: { category: 'properties' } },
        href: { description: 'Makes the whole card a link.', control: 'text', table: { category: 'properties' } }
    },
    args: {
        heading: 'Card',
        subheading: '',
        'heading-size': 'm',
        size: 'm',
        variant: 'default',
        orientation: 'vertical',
        padding: 'm',
        gap: 'm',
        elevation: 0,
        animated: false,
        href: ''
    },
    parameters: {
        docs: {
            description: {
                component: 'Groups content about one subject. Slots: `media` (image on the edge), `header`, default (content) and `footer` (actions).'
            },
            source: {
                transform: (_c: string, ctx: { args: CardArgs }) => `<onyks-card ${attrs(ctx.args)}>\n    ${TEXT}\n</onyks-card>`
            }
        }
    }
};

export default meta;
type Story = StoryObj<CardArgs>;

export const Base: Story = {};

const FULL_CODE = [
    '<onyks-card heading="Mountain valley" subheading="Tatra National Park" elevation="1">',
    `    <img slot="media" src="${IMAGE}" alt="Valley at sunrise" />`,
    `    ${TEXT}`,
    '    <onyks-button slot="footer">Book a trip</onyks-button>',
    '    <onyks-button slot="footer" variant="ghost">Details</onyks-button>',
    '</onyks-card>'
].join('\n');

export const WithMediaAndFooter: Story = {
    name: 'With image and actions',
    args: { heading: 'Mountain valley', subheading: 'Tatra National Park', elevation: 1 },
    parameters: { docs: { source: { code: FULL_CODE } } },
    render: (a) => html`
        <onyks-card
            style="max-width: 360px;"
            heading=${a.heading}
            subheading=${a.subheading || nothing}
            heading-size=${a['heading-size']}
            size=${a.size}
            variant=${a.variant}
            orientation=${a.orientation}
            padding=${a.padding}
            gap=${a.gap}
            elevation=${a.elevation}
            ?animated=${a.animated}
        >
            <img slot="media" src=${IMAGE} alt="Valley at sunrise" />
            ${TEXT}
            <onyks-button slot="footer">Book a trip</onyks-button>
            <onyks-button slot="footer" variant="ghost">Details</onyks-button>
        </onyks-card>
    `,
    play: async ({ canvasElement }) =>
    {
        const card = canvasElement.querySelector('onyks-card') as OnyksCard;
        await expect(card.shadowRoot!.querySelector('.media')).not.toHaveAttribute('hidden');
        await expect(card.shadowRoot!.querySelector('.footer')).not.toHaveAttribute('hidden');
    }
};

export const Horizontal: Story = {
    args: { heading: 'Mountain valley', subheading: 'Tatra National Park', orientation: 'horizontal' },
    render: (a) => html`
        <onyks-card style="max-width: 560px;" heading=${a.heading} subheading=${a.subheading} orientation=${a.orientation} variant=${a.variant} elevation=${a.elevation}>
            <img slot="media" src=${IMAGE} alt="Valley at sunrise" />
            ${TEXT}
            <onyks-button slot="footer" size="s">Book a trip</onyks-button>
        </onyks-card>
    `
};

export const Grid: Story = {
    name: 'Grid of link cards',
    parameters: {
        controls: { disable: true },
        docs: {
            description: { story: 'With `href` the whole card is a link. In a grid, cards in a row stretch to the same height.' },
            source: { code: '<onyks-card heading="Getting started" subheading="5 min read" href="#" animated>…</onyks-card>' }
        }
    },
    render: () => html`
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px;">
            <onyks-card heading="Getting started" subheading="5 min read" href="#" animated>Install the package and add your first component.</onyks-card>
            <onyks-card heading="Theming" subheading="8 min read" href="#" animated>Switch between built-in themes or define your own colours with CSS variables.</onyks-card>
            <onyks-card heading="Forms" subheading="6 min read" href="#" animated>Buttons, checkboxes and the calendar work in native forms.</onyks-card>
        </div>
    `,
    play: async ({ canvasElement }) =>
    {
        const cards = Array.from(canvasElement.querySelectorAll('onyks-card'));
        await expect(cards[0].shadowRoot!.querySelector('a.base')).toHaveAttribute('href', '#');

        const heights = cards.map((c) => Math.round(c.getBoundingClientRect().height));
        await expect(new Set(heights).size).toBe(1);
    }
};

export const Variants: Story = {
    parameters: {
        controls: { disable: true },
        docs: { source: { code: ['default', 'outline', 'filled'].map((v) => `<onyks-card heading="${v}" variant="${v}">Content</onyks-card>`).join('\n') } }
    },
    render: () => html`
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;">
            ${['default', 'outline', 'filled'].map((v) => html`<onyks-card heading=${v} variant=${v}>Content</onyks-card>`)}
        </div>
    `
};
