import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksTile } from '../components/tile';
import { withScript } from './source';

type TileArgs = {
    text: string;
    description: string;
    icon: string;
    selectable: boolean;
    selected: boolean;
    disabled: boolean;
    size: string;
    gap: string;
    padding: string;
    onClick: (e: Event) => void;
    onChange: (e: Event) => void;
};

const logged = (name: string, handler: (e: Event) => void) => (e: Event) =>
{
    // eslint-disable-next-line no-console
    console.log(name, (e.currentTarget as OnyksTile).selected);
    handler(e);
};

const meta: Meta<TileArgs> = {
    title: 'ONYKS WebUI/Tile',
    component: 'onyks-tile',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-tile
            icon=${a.icon}
            ?selectable=${a.selectable}
            ?selected=${a.selected}
            ?disabled=${a.disabled}
            size=${a.size}
            gap=${a.gap}
            padding=${a.padding}
            @click=${logged('click', a.onClick)}
            @change=${logged('change', a.onChange)}
        >
            ${a.text}
            ${a.description ? html`<span slot="description">${a.description}</span>` : ''}
        </onyks-tile>
    `,
    argTypes: {
        text: { description: 'The title (default slot).', control: 'text', table: { category: 'slots' } },
        description: { description: 'Secondary text under the title (`description` slot). There is also an `end` slot, e.g. for a badge or an arrow.', control: 'text', table: { category: 'slots' } },
        icon: { description: 'Bootstrap Icons code point shown at the start. Empty – no icon.', control: 'text', table: { category: 'properties' } },
        selectable: { description: 'A click / Enter / Space toggles `selected` and sends `change`.', control: 'boolean', table: { category: 'properties' } },
        selected: { control: 'boolean', table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        size: { description: 'Text size.', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        gap: { description: 'Space between the icon and the text.', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        padding: { control: { type: 'select' }, options: OnyksSchemas.padding, table: { category: 'properties' } },
        onClick: { name: 'click', description: 'The tile was activated (mouse, Enter or Space). Not sent when `disabled`.', table: { category: 'events' } },
        onChange: { name: 'change', description: 'With `selectable`: `selected` changed. `detail: { selected }`.', table: { category: 'events' } }
    },
    args: {
        text: 'Documents',
        description: '12 files',
        icon: 'F3D1',
        selectable: false,
        selected: false,
        disabled: false,
        size: 'm',
        gap: 'm',
        padding: 'm',
        onClick: fn(),
        onChange: fn()
    },
    parameters: {
        docs: {
            description: {
                component: 'A clickable box with an icon, a title and an optional description. It acts as a button (focusable, Enter / Space); with `selectable` it is a toggle that remembers `selected`.'
            }
        }
    }
};

export default meta;
type Story = StoryObj<TileArgs>;

const tileIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-tile') as OnyksTile;

// userEvent.keyboard sends keys to <body> when the focused element has its own shadow root, so they are sent to the tile directly
const press = (el: HTMLElement, key: string) =>
{
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true }));
    el.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true, composed: true, cancelable: true }));
};

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const el = tileIn(canvasElement);
        await expect(el).toHaveRole('button');

        await userEvent.click(el);
        await expect(args.onClick).toHaveBeenCalledTimes(1);

        el.focus();
        press(el, 'Enter');
        await expect(args.onClick).toHaveBeenCalledTimes(2);
        await expect(el.selected).toBe(false);
        (args.onClick as ReturnType<typeof fn>).mockClear();
    }
};

export const Selectable: Story = {
    args: { selectable: true },
    play: async ({ canvasElement, args }) =>
    {
        const el = tileIn(canvasElement);
        await expect(el).toHaveAttribute('aria-pressed', 'false');

        await userEvent.click(el);
        await expect(el.selected).toBe(true);
        await expect(el).toHaveAttribute('aria-pressed', 'true');
        await expect(args.onChange).toHaveBeenCalledTimes(1);

        el.focus();
        press(el, ' ');
        await expect(el.selected).toBe(false);
        (args.onChange as ReturnType<typeof fn>).mockClear();
        (args.onClick as ReturnType<typeof fn>).mockClear();
    }
};

export const Disabled: Story = {
    args: { disabled: true },
    play: async ({ canvasElement, args }) =>
    {
        const el = tileIn(canvasElement);
        await expect(el).toHaveAttribute('aria-disabled', 'true');
        await expect(el.tabIndex).toBe(-1);

        el.click();
        await expect(args.onClick).not.toHaveBeenCalled();
    }
};

const PLANS = [
    { icon: 'F4E1', title: 'Personal', description: '1 user, 10 GB' },
    { icon: 'F4D0', title: 'Team', description: 'Up to 10 users, 1 TB' },
    { icon: 'F1DD', title: 'Business', description: 'Unlimited users and storage' }
];

export const Group: Story = {
    name: 'Choosing one of several',
    parameters: {
        controls: { include: ['size', 'padding'] },
        docs: {
            description: { story: 'Selectable tiles where only one can be on: in `change`, turn the others off.' },
            source: {
                transform: (code: string) => withScript(code, [
                    'const tiles = document.querySelectorAll(\'onyks-tile\');',
                    '',
                    'tiles.forEach((tile) => tile.addEventListener(\'change\', () =>',
                    '{',
                    '    tiles.forEach((other) => (other.selected = other === tile));',
                    '}));'
                ])
            }
        }
    },
    render: (a) => html`
        <div
            style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px;"
            @change=${(e: Event) =>
            {
                const tiles = (e.currentTarget as HTMLElement).querySelectorAll('onyks-tile');
                tiles.forEach((other) => (other.selected = other === e.target));
                // eslint-disable-next-line no-console
                console.log('change', (e.target as OnyksTile).textContent?.trim());
                a.onChange(e);
            }}
        >
            ${PLANS.map((plan, i) => html`
                <onyks-tile style="width: 100%;" selectable ?selected=${i === 1} icon=${plan.icon} size=${a.size} padding=${a.padding}>
                    ${plan.title}
                    <span slot="description">${plan.description}</span>
                </onyks-tile>
            `)}
        </div>
    `,
    play: async ({ canvasElement }) =>
    {
        const tiles = Array.from(canvasElement.querySelectorAll('onyks-tile')) as OnyksTile[];
        await userEvent.click(tiles[2]);
        await expect(tiles.map((t) => t.selected)).toEqual([false, false, true]);
        await userEvent.click(tiles[1]);
    }
};

export const Sizes: Story = {
    parameters: { controls: { include: ['icon', 'selected'] } },
    render: (a) => html`
        <div style="display: flex; flex-wrap: wrap; align-items: start; gap: 12px;">
            ${OnyksSchemas.size.map((size) => html`
                <onyks-tile icon=${a.icon} ?selected=${a.selected} size=${size} gap=${size} padding=${size}>
                    Size ${size}
                    <span slot="description">gap and padding ${size}</span>
                </onyks-tile>
            `)}
        </div>
    `
};

export const EndSlot: Story = {
    name: 'With the end slot',
    parameters: { controls: { include: ['size'] } },
    render: (a) => html`
        <onyks-tile style="width: 320px;" icon="F3E5" size=${a.size}>
            Settings
            <span slot="description">Account, privacy, notifications</span>
            <span slot="end" class="bi bi-chevron-right" aria-hidden="true"></span>
        </onyks-tile>
    `
};
