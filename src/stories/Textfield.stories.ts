import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksTextfield, TextfieldOption } from '../components/textfield';
import { jsValue, withScript } from './source';

type TextfieldArgs = {
    label: string;
    hideLabel: boolean;
    value: string;
    placeholder: string;
    type: string;
    size: string;
    icon: string;
    help: string;
    error: boolean;
    errorText: string;
    clearable: boolean;
    passwordToggle: boolean;
    disabled: boolean;
    readonly: boolean;
    required: boolean;
    onInput: (e: Event) => void;
    onChange: (e: Event) => void;
    onOptionSelected: (e: Event) => void;
    onScrollEnd: (e: Event) => void;
};

const logged = (name: string, handler: (e: Event) => void) => (e: Event) =>
{
    // eslint-disable-next-line no-console
    console.log(name, e instanceof CustomEvent && e.detail ? e.detail : (e.target as OnyksTextfield).value);
    handler(e);
};

const meta: Meta<TextfieldArgs> = {
    title: 'ONYKS WebUI/Textfield',
    component: 'onyks-textfield',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-textfield
            label=${a.label}
            ?hide-label=${a.hideLabel}
            value=${a.value}
            placeholder=${a.placeholder}
            type=${a.type}
            size=${a.size}
            icon=${a.icon}
            help=${a.help}
            ?error=${a.error}
            error-text=${a.errorText}
            ?clearable=${a.clearable}
            ?password-toggle=${a.passwordToggle}
            ?disabled=${a.disabled}
            ?readonly=${a.readonly}
            ?required=${a.required}
            @input=${logged('input', a.onInput)}
            @change=${logged('change', a.onChange)}
        ></onyks-textfield>
    `,
    argTypes: {
        label: { description: 'Label shown above the field; also its accessible name.', control: 'text', table: { category: 'properties' } },
        hideLabel: { name: 'hide-label', description: 'Hide the label visually (screen readers still read it), e.g. for a search field.', control: 'boolean', table: { category: 'properties' } },
        value: { description: 'Current text. The `value` attribute is the starting value, restored by `form.reset()`.', control: 'text', table: { category: 'properties' } },
        placeholder: { control: 'text', table: { category: 'properties' } },
        type: { control: { type: 'select' }, options: ['text', 'email', 'password', 'number', 'search', 'tel', 'url'], table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        icon: { description: 'Bootstrap Icons code point shown at the start, e.g. `F52A` (search).', control: 'text', table: { category: 'properties' } },
        help: { description: 'Hint under the field. An error message replaces it.', control: 'text', table: { category: 'properties' } },
        error: { description: 'Mark the field as invalid (e.g. after a server check). In a form it blocks submitting.', control: 'boolean', table: { category: 'properties' } },
        errorText: { name: 'error-text', description: 'Message shown when the field is invalid. Without it the browser\'s message is used.', control: 'text', table: { category: 'properties' } },
        clearable: { description: 'Show an × button that empties the field.', control: 'boolean', table: { category: 'properties' } },
        passwordToggle: { name: 'password-toggle', description: 'With `type="password"`: a button that shows / hides the password.', control: 'boolean', table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        readonly: { control: 'boolean', table: { category: 'properties' } },
        required: { description: 'Also `minlength`, `maxlength`, `pattern`, `min`, `max` and `step` work like on `<input>`. Errors appear after the user leaves the field or submits the form.', control: 'boolean', table: { category: 'properties' } },
        onInput: { name: 'input', description: 'Every change of the text.', table: { category: 'events' } },
        onChange: { name: 'change', description: 'The text was committed (Enter, leaving the field, clearing, picking an option).', table: { category: 'events' } },
        onOptionSelected: { name: 'option-selected', description: 'Dropdown: an option was picked. `detail` is the option `{ label, value }`.', table: { category: 'events' } },
        onScrollEnd: { name: 'scroll-end', description: 'Dropdown: the list was scrolled to the bottom (`scroll-threshold` px before it). Use it to load more options.', table: { category: 'events' } }
    },
    args: {
        label: 'Full name',
        hideLabel: false,
        value: '',
        placeholder: 'Ada Lovelace',
        type: 'text',
        size: 'm',
        icon: '',
        help: '',
        error: false,
        errorText: '',
        clearable: false,
        passwordToggle: false,
        disabled: false,
        readonly: false,
        required: false,
        onInput: fn(),
        onChange: fn(),
        onOptionSelected: fn(),
        onScrollEnd: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
A one-line text input with a label, a hint and an error message. It works in forms like \`<input>\`: \`name\`, validation, \`form.reset()\`.
\`checkValidity()\`, \`reportValidity()\`, \`validity\`, \`select()\` and \`clear()\` are available on the element.

With \`dropdown\` it suggests options from \`field.options = [{ label, value }]\` (filter them on \`input\`).
**Keyboard:** ↓ ↑ move, Enter picks, Escape closes the list.
`
            }
        }
    }
};

export default meta;
type Story = StoryObj<TextfieldArgs>;

const fieldIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-textfield') as OnyksTextfield;
const inputOf = (el: OnyksTextfield) => el.shadowRoot!.querySelector('input')!;

export const Base: Story = {
    args: { help: 'As written on your ID.', clearable: true },
    play: async ({ canvasElement, args }) =>
    {
        const el = fieldIn(canvasElement);
        const input = inputOf(el);

        await expect(input).toHaveAccessibleName('Full name');
        await expect(input).toHaveAccessibleDescription('As written on your ID.');

        await userEvent.type(input, 'Grace');
        await expect(el.value).toBe('Grace');
        await expect(args.onInput).toHaveBeenCalledTimes(5);

        await userEvent.click(el.shadowRoot!.querySelector('[part="clear"]')!);
        await expect(el.value).toBe('');
        await expect(args.onChange).toHaveBeenCalled();
        (args.onInput as ReturnType<typeof fn>).mockClear();
        (args.onChange as ReturnType<typeof fn>).mockClear();
    }
};

export const Types: Story = {
    parameters: { controls: { include: ['size', 'disabled'] } },
    render: (a) => html`
        <div style="display: grid; gap: 16px; max-width: 320px;">
            <onyks-textfield style="width: 100%;" size=${a.size} ?disabled=${a.disabled} label="Search" hide-label type="search" icon="F52A" placeholder="Search…" clearable></onyks-textfield>
            <onyks-textfield style="width: 100%;" size=${a.size} ?disabled=${a.disabled} label="E-mail" type="email" icon="F32F" placeholder="name@example.com"></onyks-textfield>
            <onyks-textfield style="width: 100%;" size=${a.size} ?disabled=${a.disabled} label="Password" type="password" icon="F47B" password-toggle value="secret123"></onyks-textfield>
            <onyks-textfield style="width: 100%;" size=${a.size} ?disabled=${a.disabled} label="Quantity" type="number" min="1" max="10" value="1"></onyks-textfield>
        </div>
    `,
    play: async ({ canvasElement }) =>
    {
        const password = canvasElement.querySelectorAll('onyks-textfield')[2] as OnyksTextfield;
        const toggle = password.shadowRoot!.querySelector('[part="password-toggle"]') as HTMLButtonElement;

        await expect(inputOf(password)).toHaveAttribute('type', 'password');
        await userEvent.click(toggle);
        await expect(inputOf(password)).toHaveAttribute('type', 'text');
        await expect(toggle).toHaveAccessibleName('Hide password');
        await userEvent.click(toggle);
    }
};

export const States: Story = {
    parameters: { controls: { include: ['size'] } },
    render: (a) => html`
        <div style="display: grid; gap: 16px; max-width: 320px;">
            <onyks-textfield style="width: 100%;" size=${a.size} label="With a hint" help="We never share your e-mail."></onyks-textfield>
            <onyks-textfield style="width: 100%;" size=${a.size} label="Username" value="admin" error error-text="This username is taken."></onyks-textfield>
            <onyks-textfield style="width: 100%;" size=${a.size} label="Required" required></onyks-textfield>
            <onyks-textfield style="width: 100%;" size=${a.size} label="Read only" value="ID-2024-0042" readonly></onyks-textfield>
            <onyks-textfield style="width: 100%;" size=${a.size} label="Disabled" value="Not editable" disabled></onyks-textfield>
        </div>
    `,
    play: async ({ canvasElement }) =>
    {
        const taken = canvasElement.querySelectorAll('onyks-textfield')[1] as OnyksTextfield;
        await expect(inputOf(taken)).toHaveAttribute('aria-invalid', 'true');
        await expect(inputOf(taken)).toHaveAccessibleDescription('This username is taken.');
        await expect(taken.checkValidity()).toBe(false);
    }
};

export const Sizes: Story = {
    parameters: { controls: { include: ['icon', 'clearable'] } },
    args: { icon: 'F52A' },
    render: (a) => html`
        <div style="display: grid; gap: 16px; max-width: 320px;">
            ${OnyksSchemas.size.map((size) => html`
                <onyks-textfield style="width: 100%;" size=${size} icon=${a.icon} ?clearable=${a.clearable} label="Size ${size}" value="Text"></onyks-textfield>
            `)}
        </div>
    `
};

export const InForm: Story = {
    name: 'In a form',
    parameters: { controls: { disable: true } },
    render: () => html`
        <form
            style="display: grid; gap: 16px; max-width: 320px; justify-items: start;"
            @submit=${(e: SubmitEvent) =>
            {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                form.dataset.submitted = JSON.stringify(Object.fromEntries(new FormData(form)));
            }}
        >
            <onyks-textfield style="width: 100%;" name="email" label="E-mail" type="email" required></onyks-textfield>
            <onyks-textfield style="width: 100%;" name="code" label="Postal code" placeholder="00-000" pattern="\\d{2}-\\d{3}" help="Format: 00-000"></onyks-textfield>
            <div style="display: flex; gap: 8px;">
                <onyks-button type="submit">Send</onyks-button>
                <onyks-button type="reset" variant="outline">Reset</onyks-button>
            </div>
        </form>
    `,
    play: async ({ canvasElement }) =>
    {
        const form = canvasElement.querySelector('form')!;
        const [email, code] = Array.from(canvasElement.querySelectorAll('onyks-textfield')) as OnyksTextfield[];

        await expect(form.checkValidity()).toBe(false);

        await userEvent.type(inputOf(email), 'ada@example.com');
        await userEvent.type(inputOf(code), '123');
        await userEvent.tab();
        await waitFor(() => expect(inputOf(code)).toHaveAttribute('aria-invalid', 'true'));

        await userEvent.type(inputOf(code), '{Backspace}{Backspace}{Backspace}00-950');
        await expect(form.checkValidity()).toBe(true);

        form.requestSubmit();
        await waitFor(() => expect(JSON.parse(form.dataset.submitted ?? '{}')).toEqual({ email: 'ada@example.com', code: '00-950' }));

        form.reset();
        await waitFor(() => expect(email.value).toBe(''));
        await expect(inputOf(code)).toHaveAttribute('aria-invalid', 'false');
    }
};

const COUNTRIES: TextfieldOption[] = [
    { label: 'Austria', value: 'AT' },
    { label: 'Czechia', value: 'CZ' },
    { label: 'France', value: 'FR' },
    { label: 'Germany', value: 'DE' },
    { label: 'Italy', value: 'IT' },
    { label: 'Lithuania', value: 'LT' },
    { label: 'Poland', value: 'PL' },
    { label: 'Portugal', value: 'PT' },
    { label: 'Slovakia', value: 'SK' },
    { label: 'Spain', value: 'ES' },
    { label: 'Sweden', value: 'SE' },
    { label: 'Ukraine', value: 'UA' }
];

export const Dropdown: Story = {
    name: 'Dropdown (autocomplete)',
    parameters: {
        controls: { include: ['size', 'label', 'placeholder'] },
        docs: {
            description: { story: 'Click the field or type: typing filters the list (in your code, on `input`). Use ↓ ↑ and Enter, or click an option.' },
            source: {
                transform: (code: string) => withScript(code, [
                    'const field = document.querySelector(\'onyks-textfield\');',
                    `const countries = ${jsValue(COUNTRIES.slice(0, 3))};`,
                    '',
                    'field.options = countries;',
                    '',
                    'field.addEventListener(\'input\', () =>',
                    '{',
                    '    const text = field.value.toLowerCase();',
                    '    field.options = countries.filter((c) => c.label.toLowerCase().includes(text));',
                    '});',
                    '',
                    'field.addEventListener(\'option-selected\', (e) => console.log(e.detail.value));'
                ])
            }
        }
    },
    args: { label: 'Country', placeholder: 'Start typing…' },
    render: (a) => html`
        <div style="min-height: 320px;">
            <onyks-textfield
                dropdown
                size=${a.size}
                label=${a.label}
                placeholder=${a.placeholder}
                .options=${COUNTRIES}
                @input=${(e: Event) =>
                {
                    const field = e.currentTarget as OnyksTextfield;
                    const text = field.value.toLowerCase();
                    field.options = COUNTRIES.filter((c) => c.label.toLowerCase().includes(text));
                }}
                @option-selected=${logged('option-selected', a.onOptionSelected)}
            ></onyks-textfield>
        </div>
    `,
    play: async ({ canvasElement, args }) =>
    {
        const el = fieldIn(canvasElement);
        const input = inputOf(el);

        await userEvent.type(input, 'po');
        await waitFor(() => expect(el.options.map((o) => o.label)).toEqual(['Poland', 'Portugal']));
        await expect(input).toHaveAttribute('aria-expanded', 'true');

        await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
        await expect(el.value).toBe('Portugal');
        await expect(args.onOptionSelected).toHaveBeenCalledWith(expect.objectContaining({ detail: { label: 'Portugal', value: 'PT' } }));
        await expect(input).toHaveAttribute('aria-expanded', 'false');

        input.blur();
        el.value = '';
        el.options = COUNTRIES;
    }
};

const ITEMS = Array.from({ length: 200 }, (_, i) => ({ label: `Item ${i + 1}`, value: i + 1 }));

export const DropdownInfiniteScroll: Story = {
    name: 'Dropdown with loading on scroll',
    parameters: {
        controls: { include: ['size'] },
        docs: {
            description: { story: 'The list starts with 20 options. Scrolled to the bottom, `scroll-end` adds the next 20 (here from a local array, normally from an API).' },
            source: {
                transform: (code: string) => withScript(code, [
                    'const field = document.querySelector(\'onyks-textfield\');',
                    'field.options = await loadPage(0);',
                    '',
                    'field.addEventListener(\'scroll-end\', async () =>',
                    '{',
                    '    const more = await loadPage(field.options.length);',
                    '    field.options = [...field.options, ...more];',
                    '});'
                ])
            }
        }
    },
    render: (a) => html`
        <div style="min-height: 320px;">
            <onyks-textfield
                dropdown
                size=${a.size}
                label="Item"
                placeholder="Open and scroll the list"
                scroll-threshold="40"
                .options=${ITEMS.slice(0, 20)}
                @scroll-end=${(e: Event) =>
                {
                    logged('scroll-end', a.onScrollEnd)(e);
                    const field = e.currentTarget as OnyksTextfield;
                    const next = ITEMS.slice(field.options.length, field.options.length + 20);

                    if (next.length)
                    {
                        field.options = [...field.options, ...next];
                    }
                }}
                @option-selected=${logged('option-selected', a.onOptionSelected)}
            ></onyks-textfield>
        </div>
    `,
    play: async ({ canvasElement }) =>
    {
        const el = fieldIn(canvasElement);
        inputOf(el).focus();
        await el.updateComplete;

        const list = el.shadowRoot!.querySelector('[role="listbox"]') as HTMLElement;
        list.scrollTop = list.scrollHeight;
        list.dispatchEvent(new Event('scroll'));
        await waitFor(() => expect(el.options).toHaveLength(40));
        inputOf(el).blur();
    }
};
