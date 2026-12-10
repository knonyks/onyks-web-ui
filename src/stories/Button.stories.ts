import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';

type ButtonArgs = {
    text: string;
    size: string;
    background: string;
    variant: string;
    type: string;
    href: string;
    icon: string;
    disabled: boolean;
    loading: boolean;
    animated: boolean;
    block: boolean;
    onClick: (e: Event) => void;
};

const attrs = (a: ButtonArgs) => [
    a.size !== 'm' ? `size="${a.size}"` : '',
    a.background !== 'accent' ? `background="${a.background}"` : '',
    a.variant !== 'solid' ? `variant="${a.variant}"` : '',
    a.type !== 'button' && !a.href ? `type="${a.type}"` : '',
    a.href ? `href="${a.href}"` : '',
    a.icon ? `icon="${a.icon}"` : '',
    a.disabled ? 'disabled' : '',
    a.loading ? 'loading' : '',
    a.animated ? 'animated' : '',
    a.block ? 'block' : ''
].filter(Boolean).join(' ');

const meta: Meta<ButtonArgs> = {
    title: 'ONYKS WebUI/Button',
    component: 'onyks-button',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-button
            size=${a.size}
            background=${a.background}
            variant=${a.variant}
            type=${a.type}
            href=${a.href}
            icon=${a.icon}
            ?disabled=${a.disabled}
            ?loading=${a.loading}
            ?animated=${a.animated}
            ?block=${a.block}
            @click=${a.onClick}
        >${a.text}</onyks-button>
    `,
    argTypes: {
        text: { description: 'Button text (default slot).', control: 'text', table: { category: 'slots' } },
        size: { description: 'Size.', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        background: { description: 'Colour.', control: { type: 'select' }, options: OnyksSchemas.background, table: { category: 'properties' } },
        variant: { description: '`solid` (filled), `outline` (border) or `ghost` (text only).', control: { type: 'inline-radio' }, options: ['solid', 'outline', 'ghost'], table: { category: 'properties' } },
        type: { description: '`submit` and `reset` work with the surrounding `<form>`.', control: { type: 'inline-radio' }, options: ['button', 'submit', 'reset'], table: { category: 'properties' } },
        href: { description: 'Renders a link instead of a button.', control: 'text', table: { category: 'properties' } },
        icon: { description: 'Bootstrap Icons code point, e.g. `F52A` for [search](https://icons.getbootstrap.com/icons/search/).', control: 'text', table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        loading: { description: 'Shows a spinner and blocks clicks.', control: 'boolean', table: { category: 'properties' } },
        animated: { description: '3D "pressable" look.', control: 'boolean', table: { category: 'properties' } },
        block: { description: 'Full width of the container.', control: 'boolean', table: { category: 'properties' } },
        onClick: { name: 'click', table: { category: 'events' } }
    },
    args: {
        text: 'Button',
        size: 'm',
        background: 'accent',
        variant: 'solid',
        type: 'button',
        href: '',
        icon: '',
        disabled: false,
        loading: false,
        animated: false,
        block: false,
        onClick: fn()
    },
    parameters: {
        docs: {
            source: {
                transform: (_code: string, ctx: { args: ButtonArgs }) =>
                {
                    const a = attrs(ctx.args);
                    return `<onyks-button${a ? ' ' + a : ''}>${ctx.args.text}</onyks-button>`;
                }
            }
        }
    }
};

export default meta;
type Story = StoryObj<ButtonArgs>;

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const button = canvasElement.querySelector('onyks-button')!;
        await userEvent.click(button);
        await expect(args.onClick).toHaveBeenCalledTimes(1);
    }
};

export const WithIcon: Story = {
    name: 'With icon',
    args: { icon: 'F52A', text: 'Search' }
};

export const Variants: Story = {
    parameters: {
        controls: { include: ['size', 'background'] },
        docs: {
            source: {
                code: [
                    '<onyks-button>Solid</onyks-button>',
                    '<onyks-button variant="outline">Outline</onyks-button>',
                    '<onyks-button variant="ghost">Ghost</onyks-button>',
                    '<onyks-button icon="F3E5" label="Settings"></onyks-button>'
                ].join('\n')
            }
        }
    },
    render: (a) => html`
        <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
            <onyks-button size=${a.size} background=${a.background}>Solid</onyks-button>
            <onyks-button size=${a.size} background=${a.background} variant="outline">Outline</onyks-button>
            <onyks-button size=${a.size} background=${a.background} variant="ghost">Ghost</onyks-button>
            <onyks-button size=${a.size} background=${a.background} icon="F3E5" label="Settings"></onyks-button>
        </div>
    `
};

export const Loading: Story = {
    args: { loading: true, text: 'Saving…' },
    play: async ({ canvasElement, args }) =>
    {
        await userEvent.click(canvasElement.querySelector('onyks-button')!, { pointerEventsCheck: 0 });
        await expect(args.onClick).not.toHaveBeenCalled();
    }
};

export const Animated: Story = {
    args: { animated: true, text: 'Press me' }
};

export const InForm: Story = {
    name: 'In a form',
    parameters: {
        controls: { disable: true },
        docs: {
            description: {
                story: '`type="submit"` submits the surrounding form (with validation and `name`/`value`), `type="reset"` resets it.'
            },
            source: {
                code: [
                    '<form>',
                    '    <input name="email" type="email" required placeholder="E-mail" />',
                    '    <onyks-button type="reset" variant="outline" background="gray">Reset</onyks-button>',
                    '    <onyks-button type="submit" name="action" value="subscribe">Subscribe</onyks-button>',
                    '</form>'
                ].join('\n')
            }
        }
    },
    render: () =>
    {
        const submitted = fn();
        return html`
            <form
                style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;"
                @submit=${(e: SubmitEvent) =>
                {
                    e.preventDefault();
                    submitted(Object.fromEntries(new FormData(e.target as HTMLFormElement, e.submitter)));
                    (e.target as HTMLFormElement).dataset.submitted = JSON.stringify(Object.fromEntries(new FormData(e.target as HTMLFormElement, e.submitter)));
                }}
            >
                <input name="email" type="email" value="ada@example.com" required placeholder="E-mail" style="padding: 8px; border-radius: 6px; border: 1px solid #888;" />
                <onyks-button type="reset" variant="outline" background="gray">Reset</onyks-button>
                <onyks-button type="submit" name="action" value="subscribe">Subscribe</onyks-button>
            </form>
        `;
    },
    play: async ({ canvasElement }) =>
    {
        const form = canvasElement.querySelector('form')!;
        await userEvent.click(form.querySelector('onyks-button[type="submit"]')!);
        await waitFor(() => expect(JSON.parse(form.dataset.submitted ?? '{}')).toEqual({ email: 'ada@example.com', action: 'subscribe' }));
    }
};

export const Link: Story = {
    args: { href: 'https://github.com/knonyks/onyks-web-ui', text: 'Open on GitHub', variant: 'outline', icon: 'F3ED' }
};
