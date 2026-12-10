import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, waitFor } from 'storybook/test';
import type { OnyksContainer } from '../components/container';

type ContainerArgs = {
    type: string;
    gap: string;
    padding: string;
    align: string;
    justify: string;
    cols: number;
    rows: number;
    'min-col-width': string;
    'mobile-breakpoint': number;
    nowrap: boolean;
};

const SPACING = ['none', 's', 'm', 'l', 'xl'];

const attrs = (a: ContainerArgs) => [
    `type="${a.type}"`,
    a.gap ? `gap="${a.gap}"` : '',
    a.padding ? `padding="${a.padding}"` : '',
    a.align !== 'stretch' ? `align="${a.align}"` : '',
    a.justify !== 'start' ? `justify="${a.justify}"` : '',
    a.type === 'grid' && a.cols && !a['min-col-width'] ? `cols="${a.cols}"` : '',
    a.type === 'grid' && a.rows ? `rows="${a.rows}"` : '',
    a.type === 'grid' && a['min-col-width'] ? `min-col-width="${a['min-col-width']}"` : '',
    a['mobile-breakpoint'] ? `mobile-breakpoint="${a['mobile-breakpoint']}"` : '',
    a.type === 'group' && a.nowrap ? 'nowrap' : ''
].filter(Boolean).join(' ');

const box = (label: string, extra = '') => html`<onyks-panel padding="s" variant="filled" subcols=${extra || '1'}>${label}</onyks-panel>`;

const container = (a: ContainerArgs, children: unknown) => html`
    <onyks-container
        type=${a.type}
        gap=${a.gap}
        padding=${a.padding}
        align=${a.align}
        justify=${a.justify}
        cols=${a.cols}
        rows=${a.rows}
        min-col-width=${a['min-col-width']}
        mobile-breakpoint=${a['mobile-breakpoint']}
        ?nowrap=${a.nowrap}
    >${children}</onyks-container>
`;

const meta: Meta<ContainerArgs> = {
    title: 'ONYKS WebUI/Container',
    component: 'onyks-container',
    tags: ['autodocs'],
    argTypes: {
        type: { description: '`stack` (column), `group` (wrapping row) or `grid`.', control: { type: 'select' }, options: ['stack', 'group', 'grid'], table: { category: 'properties' } },
        gap: { description: 'Space between children.', control: { type: 'select' }, options: SPACING, table: { category: 'properties' } },
        padding: { description: 'Inner spacing.', control: { type: 'select' }, options: SPACING, table: { category: 'properties' } },
        align: { description: 'Cross-axis alignment.', control: { type: 'select' }, options: ['start', 'center', 'end', 'stretch', 'baseline'], table: { category: 'properties' } },
        justify: { description: 'Main-axis distribution.', control: { type: 'select' }, options: ['start', 'center', 'end', 'between', 'around', 'evenly'], table: { category: 'properties' } },
        cols: { description: 'Grid: number of equal columns. Children can span columns / rows with `subcols` / `subrows` (1–12).', control: { type: 'number', min: 1, max: 12 }, table: { category: 'grid' } },
        rows: { description: 'Grid: number of equal rows (optional).', control: { type: 'number', min: 0, max: 12 }, table: { category: 'grid' } },
        'min-col-width': { description: 'Grid: responsive columns at least this wide, e.g. `200px`. Overrides `cols`.', control: 'text', table: { category: 'grid' } },
        'mobile-breakpoint': { description: 'At or below this **container** width (px) it collapses to one column. `0` disables it.', control: 'number', table: { category: 'properties' } },
        nowrap: { description: 'Group: keep children on one line.', control: 'boolean', table: { category: 'properties' } }
    },
    args: {
        type: 'stack',
        gap: 'm',
        padding: '',
        align: 'stretch',
        justify: 'start',
        cols: 3,
        rows: 0,
        'min-col-width': '',
        'mobile-breakpoint': 0,
        nowrap: false
    },
    parameters: {
        docs: {
            description: {
                component: 'Layout container for stacking, grouping and grids, using the design spacing tokens.'
            }
        }
    }
};

export default meta;
type Story = StoryObj<ContainerArgs>;

const sourceFor = (children: string[]) => ({
    docs: {
        source: {
            transform: (_c: string, ctx: { args: ContainerArgs }) => [
                `<onyks-container ${attrs(ctx.args)}>`,
                ...children.map((c) => `    ${c}`),
                '</onyks-container>'
            ].join('\n')
        }
    }
});

export const Stack: Story = {
    render: (a) => container(a, html`${box('First')}${box('Second')}${box('Third')}`),
    parameters: sourceFor(['<div>First</div>', '<div>Second</div>', '<div>Third</div>'])
};

export const Group: Story = {
    args: { type: 'group', align: 'center' },
    render: (a) => container(a, html`
        <onyks-button>Save</onyks-button>
        <onyks-button variant="outline" background="gray">Cancel</onyks-button>
        <onyks-button variant="ghost" background="gray">Help</onyks-button>
    `),
    parameters: sourceFor([
        '<onyks-button>Save</onyks-button>',
        '<onyks-button variant="outline" background="gray">Cancel</onyks-button>',
        '<onyks-button variant="ghost" background="gray">Help</onyks-button>'
    ])
};

export const Grid: Story = {
    args: { type: 'grid', cols: 3, 'mobile-breakpoint': 500 },
    parameters: {
        docs: {
            description: { story: 'Children span cells with `subcols` / `subrows`. Below `mobile-breakpoint` (the container\'s own width) everything becomes one column.' },
            source: sourceFor([
                '<div subcols="2">Spans 2 columns</div>',
                '<div>1</div>',
                '<div>2</div>',
                '<div subcols="3">Spans 3 columns</div>',
                '<div>3</div>'
            ]).docs.source
        }
    },
    render: (a) => container(a, html`
        ${box('Spans 2 columns', '2')}${box('1')}${box('2')}${box('Spans 3 columns', '3')}${box('3')}
    `)
};

export const ResponsiveGrid: Story = {
    name: 'Responsive grid (min-col-width)',
    args: { type: 'grid', 'min-col-width': '180px' },
    parameters: {
        docs: {
            description: { story: 'With `min-col-width` the grid fits as many columns as possible, no breakpoints needed. Resize the canvas.' },
            source: sourceFor(Array.from({ length: 6 }, (_, i) => `<onyks-panel>Card ${i + 1}</onyks-panel>`)).docs.source
        }
    },
    render: (a) => container(a, html`${Array.from({ length: 6 }, (_, i) => html`<onyks-panel elevation="1">Card ${i + 1}</onyks-panel>`)}`)
};

export const Collapsing: Story = {
    name: 'Collapses in a narrow container',
    args: { type: 'grid', cols: 3, 'mobile-breakpoint': 500 },
    parameters: { controls: { disable: true } },
    render: (a) => html`
<div style="width: 420px; border: 1px dashed var(--onyks-surface-1-border); padding: 8px;">${container(a, html`${box('A', '2')}${box('B')}${box('C')}`)}</div>
    `,
    play: async ({ canvasElement }) =>
    {
        const el = canvasElement.querySelector('onyks-container') as OnyksContainer;
        await waitFor(() => expect(el.collapsed).toBe(true));
        await expect(getComputedStyle(el).gridTemplateColumns.split(' ')).toHaveLength(1);

        (el.parentElement as HTMLElement).style.width = '900px';
        await waitFor(() => expect(el.collapsed).toBe(false));
        await expect(getComputedStyle(el).gridTemplateColumns.split(' ')).toHaveLength(3);
    }
};
