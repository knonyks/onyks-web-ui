import { html, nothing } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksNav } from '../components/nav';

type NavArgs = {
    size: string;
    'mobile-breakpoint': number;
    collapse: string;
    align: string;
};

type NavContent = {
    links: number;
    actions?: boolean;
    persistent?: boolean;
    searchWidth?: string;
    wrapper?: string;
};

const LOGO_STYLE = 'height: 36px; display: block;';

const renderNav = (args: NavArgs, c: NavContent) =>
{
    const nav = html`
        <onyks-nav
            size=${args.size}
            mobile-breakpoint=${args['mobile-breakpoint']}
            collapse=${args.collapse}
            align=${args.align}
        >
            <img slot="start" src="logo.png" alt="ONYKS" style=${LOGO_STYLE} />
            ${Array.from({ length: c.links }, (_, i) => html`
                <a slot="nav" href="#" ?selected=${i === 0} @click=${(e: Event) => e.preventDefault()}>Element No. ${i + 1}</a>
            `)}
            ${c.actions
                ? html`
                    <onyks-textfield slot="end" placeholder="Search…" size="s" style="width: ${c.searchWidth ?? '220px'};"></onyks-textfield>
                    <onyks-button slot="end" size="s" background="gray">Log in</onyks-button>
                    <onyks-button slot="end" size="s">Sign up</onyks-button>
                `
                : nothing}
            ${c.persistent ? html`<onyks-avatar slot="persistent" size="s" emoji="🦊"></onyks-avatar>` : nothing}
        </onyks-nav>
    `;

    return c.wrapper ? html`<div style=${c.wrapper}>${nav}</div>` : nav;
};

const indent = (lines: string[], depth: number) => lines.map((line) => (line ? '    '.repeat(depth) + line : line));

const navCode = (args: NavArgs, c: NavContent) =>
{
    const attrs = [
        `size="${args.size}"`,
        `mobile-breakpoint="${args['mobile-breakpoint']}"`,
        `collapse="${args.collapse}"`,
        `align="${args.align}"`
    ].join(' ');

    const body = [
        `<img slot="start" src="logo.png" alt="ONYKS" style="${LOGO_STYLE}" />`,
        '',
        ...Array.from({ length: c.links }, (_, i) => `<a slot="nav" href="#"${i === 0 ? ' selected' : ''}>Element No. ${i + 1}</a>`),
        ...(c.actions
            ? [
                '',
                `<onyks-textfield slot="end" placeholder="Search…" size="s" style="width: ${c.searchWidth ?? '220px'};"></onyks-textfield>`,
                '<onyks-button slot="end" size="s" background="gray">Log in</onyks-button>',
                '<onyks-button slot="end" size="s">Sign up</onyks-button>'
            ]
            : []),
        ...(c.persistent ? ['', '<onyks-avatar slot="persistent" size="s" emoji="🦊"></onyks-avatar>'] : [])
    ];

    const nav = [`<onyks-nav ${attrs}>`, ...indent(body, 1), '</onyks-nav>'];

    const lines = c.wrapper ? [`<div style="${c.wrapper}">`, ...indent(nav, 1), '</div>'] : nav;

    return lines.join('\n');
};

const story = (content: NavContent, extra: Story = {}): Story => ({
    ...extra,
    render: (args) => renderNav(args, content),
    parameters: {
        ...extra.parameters,
        docs: {
            ...extra.parameters?.docs,
            source: {
                transform: (_code: string, ctx: { args: NavArgs }) => navCode(ctx.args, content)
            }
        }
    }
});

const getNav = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-nav') as OnyksNav;

const meta: Meta<NavArgs> = {
    title: 'ONYKS WebUI/Navigation',
    component: 'onyks-nav',
    tags: ['autodocs'],
    argTypes: {
        size: {
            description: 'Height and font size of the bar.',
            control: { type: 'select' },
            options: OnyksSchemas.size,
            table: { category: 'properties' }
        },
        'mobile-breakpoint': {
            description: 'The nav collapses into a menu when it is at most this many pixels wide (the nav\'s own width, not the window\'s). `0` disables the breakpoint.',
            control: { type: 'number' },
            table: { category: 'properties' }
        },
        collapse: {
            description: '`auto`: collapse below the breakpoint **or** when the content does not fit. `always`: menu only. `never`: items scroll horizontally.',
            control: { type: 'select' },
            options: ['auto', 'always', 'never'],
            table: { category: 'properties' }
        },
        align: {
            description: 'Alignment of the `nav` items on desktop.',
            control: { type: 'select' },
            options: ['start', 'center', 'end'],
            table: { category: 'properties' }
        }
    },
    args: {
        size: 'm',
        'mobile-breakpoint': 900,
        collapse: 'auto',
        align: 'center'
    },
    parameters: {
        docs: {
            description: {
                component: `
A top navigation bar built from four slots:

| Slot | Desktop | Collapsed (mobile) |
|---|---|---|
| \`start\` (or default) | left | left |
| \`nav\` | inline items | vertical list in the menu |
| \`end\` | right | wrapped row under the list in the menu |
| \`persistent\` | far right | stays in the bar, next to the menu button |

Clicked \`nav\` items get the \`selected\` attribute (disable with \`auto-select="false"\`) and the nav fires \`nav-select\`.
Opening or closing the menu fires \`menu-toggle\`. The menu closes on Escape, on a click outside and after choosing an item.

To style slotted content only in the collapsed state, use the reflected \`collapsed\` attribute, e.g.
\`onyks-nav[collapsed] onyks-textfield { width: 100%; }\`.
`
            }
        }
    }
};

export default meta;
type Story = StoryObj<NavArgs>;

export const Base: Story = story({ links: 5 });

export const WithSearchAndButtons: Story = story(
    { links: 4, actions: true },
    { name: 'With search and buttons' }
);

export const Persistent: Story = story(
    { links: 4, actions: true, persistent: true },
    {
        name: 'Persistent slot',
        parameters: {
            docs: {
                description: {
                    story: 'Content in the `persistent` slot stays visible in the bar when the nav collapses. Resize the canvas to see it.'
                }
            }
        }
    }
);

export const Mobile: Story = story(
    {
        links: 4,
        actions: true,
        persistent: true,
        searchWidth: '100%',
        wrapper: 'width: 380px; height: 420px; border: 1px dashed var(--onyks-surface-1-border);'
    },
    {
        name: 'Mobile (narrow container)',
        parameters: {
            docs: {
                description: {
                    story: 'The breakpoint is measured on the nav itself, so a narrow container is enough to get the mobile layout. Search and buttons wrap inside the menu.'
                }
            }
        },
        play: async ({ canvasElement }) =>
        {
            const el = getNav(canvasElement);
            await waitFor(() => expect(el.collapsed).toBe(true));

            const toggle = el.shadowRoot!.querySelector('.toggle') as HTMLButtonElement;
            await expect(toggle).toHaveAttribute('aria-expanded', 'false');

            await userEvent.click(toggle);
            await waitFor(() => expect(el.open).toBe(true));
            await expect(toggle).toHaveAttribute('aria-expanded', 'true');

            await userEvent.keyboard('{Escape}');
            await waitFor(() => expect(el.open).toBe(false));

            await userEvent.click(toggle);
            await waitFor(() => expect(el.open).toBe(true));
            const third = el.querySelectorAll('[slot="nav"]')[2] as HTMLElement;
            await userEvent.click(third);
            await waitFor(() => expect(el.open).toBe(false));
            await expect(third).toHaveAttribute('selected');
            await expect(el.querySelectorAll('[slot="nav"][selected]')).toHaveLength(1);
        }
    }
);

export const Overflow: Story = story(
    { links: 12, actions: true, wrapper: 'width: 700px; height: 420px;' },
    {
        name: 'Collapses when content does not fit',
        args: { 'mobile-breakpoint': 0 },
        parameters: {
            docs: {
                description: {
                    story: 'With `mobile-breakpoint="0"` the nav collapses only when its content does not fit (here: 700px container, too many items).'
                }
            }
        },
        play: async ({ canvasElement }) =>
        {
            const el = getNav(canvasElement);
            await waitFor(() => expect(el.collapsed).toBe(true));

            el.parentElement!.style.width = '3000px';
            await waitFor(() => expect(el.collapsed).toBe(false));
        }
    }
);

export const AlwaysCollapsed: Story = story(
    { links: 5, actions: true, wrapper: 'height: 420px;' },
    {
        name: 'Always collapsed',
        args: { collapse: 'always' }
    }
);
