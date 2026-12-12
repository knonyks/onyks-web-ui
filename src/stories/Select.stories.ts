import { html } from 'lit';
import type { ArgTypes, Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksSelect, OnyksSelectOption } from '../components/select';
import { withScript } from './source';

type SelectArgs = {
    multiple: boolean;
    disabled: boolean;
    readonly: boolean;
    required: boolean;
    deselectable: boolean;
    size: string;
    label: string;
    onChange: (e: Event) => void;
};

const FRUIT = ['Apple', 'Banana', 'Cherry', 'Grapes', 'Kiwi', 'Lemon', 'Mango', 'Orange', 'Peach', 'Pear', 'Pineapple', 'Plum', 'Strawberry', 'Watermelon'];

const log = (handler: (e: Event) => void) => (e: CustomEvent) =>
{
    // eslint-disable-next-line no-console
    console.log('change', e.detail.value);
    handler(e);
};

// attributes, slots, methods and events of the elements used inside, shown in the table of the main element
const OPTION_PARTS: ArgTypes = {
    option_slot: { name: '(default)', description: 'Text of the option.', control: false, table: { category: '<onyks-select-option>', type: { summary: 'slot' } } },
    option_value: { name: 'value', description: 'Value sent in `change` and with the form. Empty – the text of the option.', control: false, table: { category: '<onyks-select-option>', type: { summary: 'attribute' } } },
    option_selected: { name: 'selected', description: 'The option is selected.', control: false, table: { category: '<onyks-select-option>', type: { summary: 'attribute' } } },
    option_disabled: { name: 'disabled', description: 'The option cannot be selected.', control: false, table: { category: '<onyks-select-option>', type: { summary: 'attribute' } } }
};

const meta: Meta<SelectArgs> = {
    title: 'ONYKS WebUI/Select',
    component: 'onyks-select',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-select
            style="max-width: 320px;"
            ?multiple=${a.multiple}
            ?disabled=${a.disabled}
            ?readonly=${a.readonly}
            ?required=${a.required}
            ?deselectable=${a.deselectable}
            size=${a.size}
            label=${a.label}
            @change=${log(a.onChange)}
        >
            ${FRUIT.map((fruit, i) => html`
                <onyks-select-option value=${fruit.toLowerCase()} ?selected=${i === 2}>${fruit}</onyks-select-option>
            `)}
        </onyks-select>
    `,
    argTypes: {
        multiple: { description: 'Allow several options. A click (or Space) toggles an option, Shift+click / Shift+arrows select a range, Ctrl/⌘+A selects all.', control: 'boolean', table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        readonly: { description: 'The selection is shown but cannot be changed; the list can still be scrolled and focused.', control: 'boolean', table: { category: 'properties' } },
        required: { description: 'In a form: at least one option must be selected.', control: 'boolean', table: { category: 'properties' } },
        deselectable: { description: 'Single selection: clicking the selected option clears it.', control: 'boolean', table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        label: { description: 'Accessible name. Or point `aria-labelledby` at a visible label.', control: 'text', table: { category: 'properties' } },
        onChange: { name: 'change', description: 'The user changed the selection. `detail: { value, option, selected }`; `value` is a string, or an array with `multiple`.', table: { category: 'events' } },
        ...OPTION_PARTS
    },
    args: {
        multiple: false,
        disabled: false,
        readonly: false,
        required: false,
        deselectable: false,
        size: 'm',
        label: 'Fruit',
        onChange: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
A list of options to pick from (a listbox, always open). Options are \`<onyks-select-option>\` elements with \`value\` (defaults to their text), \`selected\` and \`disabled\`.

**Keyboard:** ↑ ↓ Home End move (in a single list they also select), Space / Enter select, typing jumps to an option by its first letters.
Works in forms: with \`name\` every selected value is sent. \`value\`, \`selectedOptions\`, \`getSelectedItems()\`, \`selectAll()\` and \`clearSelection()\` are available on the element.
The list height is limited by \`--onyks-select-max-height\` (default 320px); \`scroll-end\` fires at the bottom, e.g. to load more options.
`
            },
            source: {
                transform: (code: string) => withScript(code, [
                    'document.querySelector(\'onyks-select\').addEventListener(\'change\', (e) => console.log(e.detail.value));'
                ])
            }
        }
    }
};

export default meta;
type Story = StoryObj<SelectArgs>;

const selectIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-select') as OnyksSelect;
const option = (el: OnyksSelect, text: string) => el.options.find((o) => o.label === text) as OnyksSelectOption;

// user-event sends keys to <body> when the focused element has its own shadow root, so press on the option directly
const press = (key: string, init: KeyboardEventInit = {}) =>
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init }));

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const el = selectIn(canvasElement);
        await expect(el).toHaveRole('listbox');
        await expect(el.value).toBe('cherry');

        await userEvent.click(option(el, 'Kiwi'));
        await expect(el.value).toBe('kiwi');
        await expect(option(el, 'Cherry').selected).toBe(false);
        await expect(args.onChange).toHaveBeenCalledTimes(1);

        press('ArrowDown');
        await waitFor(() => expect(el.value).toBe('lemon'));
        await expect(document.activeElement).toBe(option(el, 'Lemon'));

        press('w');
        await waitFor(() => expect(el.value).toBe('watermelon'));

        el.value = 'cherry';
        (args.onChange as ReturnType<typeof fn>).mockClear();
    }
};

export const Multiple: Story = {
    args: { multiple: true },
    play: async ({ canvasElement, args }) =>
    {
        const el = selectIn(canvasElement);

        await userEvent.click(option(el, 'Apple'));
        await userEvent.click(option(el, 'Banana'));
        await expect(el.value).toEqual(['apple', 'banana', 'cherry']);

        await userEvent.click(option(el, 'Banana'));
        await expect(el.value).toEqual(['apple', 'cherry']);
        await expect(option(el, 'Banana')).toHaveAttribute('aria-selected', 'false');

        press('a', { ctrlKey: true });
        await waitFor(() => expect(el.getSelectedItems()).toHaveLength(FRUIT.length));

        el.value = ['cherry'];
        (args.onChange as ReturnType<typeof fn>).mockClear();
    }
};

export const ReadOnly: Story = {
    name: 'Read only',
    args: { readonly: true, multiple: true },
    play: async ({ canvasElement, args }) =>
    {
        const el = selectIn(canvasElement);
        await userEvent.click(option(el, 'Apple'));
        await expect(el.value).toEqual(['cherry']);
        await expect(args.onChange).not.toHaveBeenCalled();
    }
};

export const DisabledOptions: Story = {
    name: 'Disabled options',
    parameters: { controls: { include: ['multiple', 'size'] } },
    render: (a) => html`
        <onyks-select style="max-width: 320px;" label="Delivery" ?multiple=${a.multiple} size=${a.size} @change=${log(a.onChange)}>
            <onyks-select-option value="standard" selected>Standard (3–5 days)</onyks-select-option>
            <onyks-select-option value="express">Express (1–2 days)</onyks-select-option>
            <onyks-select-option value="same-day" disabled>Same day (not available)</onyks-select-option>
            <onyks-select-option value="pickup">Pick up in store</onyks-select-option>
        </onyks-select>
    `,
    play: async ({ canvasElement }) =>
    {
        const el = selectIn(canvasElement);
        await userEvent.click(option(el, 'Same day (not available)'));
        await expect(el.value).toBe('standard');

        option(el, 'Express (1–2 days)').focus();
        press('ArrowDown');
        await waitFor(() => expect(el.value).toBe('pickup'));
        el.value = 'standard';
    }
};

export const InForm: Story = {
    name: 'In a form',
    parameters: { controls: { disable: true } },
    render: () => html`
        <form
            style="display: grid; gap: 12px; max-width: 320px; justify-items: start;"
            @submit=${(e: SubmitEvent) =>
            {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                form.dataset.submitted = JSON.stringify(new FormData(form).getAll('toppings'));
            }}
        >
            <span id="toppings-label">Pizza toppings</span>
            <onyks-select style="justify-self: stretch;" name="toppings" aria-labelledby="toppings-label" multiple required>
                <onyks-select-option>Cheese</onyks-select-option>
                <onyks-select-option>Ham</onyks-select-option>
                <onyks-select-option>Mushrooms</onyks-select-option>
                <onyks-select-option>Olives</onyks-select-option>
                <onyks-select-option>Pineapple</onyks-select-option>
            </onyks-select>
            <onyks-button type="submit">Order</onyks-button>
        </form>
    `,
    play: async ({ canvasElement }) =>
    {
        const form = canvasElement.querySelector('form')!;
        const el = selectIn(canvasElement);

        await expect(form.checkValidity()).toBe(false);

        await userEvent.click(option(el, 'Cheese'));
        await userEvent.click(option(el, 'Olives'));
        await expect(form.checkValidity()).toBe(true);

        await userEvent.click(canvasElement.querySelector('onyks-button')!);
        await waitFor(() => expect(JSON.parse(form.dataset.submitted ?? '[]')).toEqual(['Cheese', 'Olives']));

        form.reset();
        await waitFor(() => expect(el.getSelectedItems()).toEqual([]));
    }
};

export const LoadMore: Story = {
    name: 'Loading more on scroll',
    parameters: {
        controls: { disable: true },
        docs: {
            description: { story: 'Scroll to the bottom: `scroll-end` adds the next 20 options.' },
            source: {
                transform: (code: string) => withScript(code, [
                    'const select = document.querySelector(\'onyks-select\');',
                    'let count = 20;',
                    '',
                    'select.addEventListener(\'scroll-end\', () =>',
                    '{',
                    '    for (let i = 0; i < 20; i++)',
                    '    {',
                    '        const option = document.createElement(\'onyks-select-option\');',
                    '        option.textContent = `Item ${++count}`;',
                    '        select.append(option);',
                    '    }',
                    '});'
                ])
            }
        }
    },
    render: () =>
    {
        let count = 20;

        return html`
            <onyks-select
                style="max-width: 320px; --onyks-select-max-height: 240px;"
                label="Items"
                scroll-threshold="40"
                @scroll-end=${(e: Event) =>
                {
                    const select = e.currentTarget as OnyksSelect;

                    for (let i = 0; i < 20; i++)
                    {
                        const option = document.createElement('onyks-select-option');
                        option.textContent = `Item ${++count}`;
                        select.append(option);
                    }
                }}
            >
                ${Array.from({ length: 20 }, (_, i) => html`<onyks-select-option>Item ${i + 1}</onyks-select-option>`)}
            </onyks-select>
        `;
    },
    play: async ({ canvasElement }) =>
    {
        const el = selectIn(canvasElement);
        const list = el.shadowRoot!.querySelector('.content') as HTMLElement;
        list.scrollTop = list.scrollHeight;
        list.dispatchEvent(new Event('scroll'));
        await waitFor(() => expect(el.options).toHaveLength(40));
    }
};
