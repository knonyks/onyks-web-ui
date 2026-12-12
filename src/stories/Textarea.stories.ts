import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksTextarea } from '../components/textarea';

type TextareaArgs = {
    label: string;
    value: string;
    placeholder: string;
    rows: number;
    resize: string;
    size: string;
    help: string;
    counter: boolean;
    maxlength: number | undefined;
    error: boolean;
    errorText: string;
    disabled: boolean;
    readonly: boolean;
    required: boolean;
    onInput: (e: Event) => void;
    onChange: (e: Event) => void;
};

const logged = (name: string, handler: (e: Event) => void) => (e: Event) =>
{
    // eslint-disable-next-line no-console
    console.log(name, (e.target as OnyksTextarea).value);
    handler(e);
};

const meta: Meta<TextareaArgs> = {
    title: 'ONYKS WebUI/Textarea',
    component: 'onyks-textarea',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-textarea
            style="max-width: 480px;"
            label=${a.label}
            value=${a.value}
            placeholder=${a.placeholder}
            rows=${a.rows}
            resize=${a.resize}
            size=${a.size}
            help=${a.help}
            ?counter=${a.counter}
            maxlength=${ifDefined(a.maxlength)}
            ?error=${a.error}
            error-text=${a.errorText}
            ?disabled=${a.disabled}
            ?readonly=${a.readonly}
            ?required=${a.required}
            @input=${logged('input', a.onInput)}
            @change=${logged('change', a.onChange)}
        ></onyks-textarea>
    `,
    argTypes: {
        label: { description: 'Label shown above the field; also its accessible name. `hide-label` hides it visually.', control: 'text', table: { category: 'properties' } },
        value: { description: 'Current text. The `value` attribute is the starting value, restored by `form.reset()`.', control: 'text', table: { category: 'properties' } },
        placeholder: { control: 'text', table: { category: 'properties' } },
        rows: { description: 'Visible lines.', control: { type: 'number', min: 1 }, table: { category: 'properties' } },
        resize: { description: '`auto` – grows with the text (starting at `rows` lines).', control: { type: 'select' }, options: ['none', 'vertical', 'horizontal', 'both', 'auto'], table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        help: { description: 'Hint under the field. An error message replaces it.', control: 'text', table: { category: 'properties' } },
        counter: { description: 'Character counter; with `maxlength` it shows `12 / 200`.', control: 'boolean', table: { category: 'properties' } },
        maxlength: { description: 'Also `minlength`.', control: { type: 'number', min: 0 }, table: { category: 'properties' } },
        error: { description: 'Mark the field as invalid. In a form it blocks submitting.', control: 'boolean', table: { category: 'properties' } },
        errorText: { name: 'error-text', description: 'Message shown when the field is invalid. Without it the browser\'s message is used.', control: 'text', table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        readonly: { control: 'boolean', table: { category: 'properties' } },
        required: { control: 'boolean', table: { category: 'properties' } },
        onInput: { name: 'input', description: 'Every change of the text.', table: { category: 'events' } },
        onChange: { name: 'change', description: 'The text was committed (the field lost focus after a change).', table: { category: 'events' } }
    },
    args: {
        label: 'Message',
        value: '',
        placeholder: 'Write a few words…',
        rows: 3,
        resize: 'vertical',
        size: 'm',
        help: '',
        counter: false,
        maxlength: undefined,
        error: false,
        errorText: '',
        disabled: false,
        readonly: false,
        required: false,
        onInput: fn(),
        onChange: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
A multi-line text field with a label, a hint, an error message and an optional character counter.
It works in forms like \`<textarea>\`: \`name\`, \`required\`, \`minlength\` / \`maxlength\`, \`form.reset()\`; \`checkValidity()\`, \`reportValidity()\` and \`select()\` are available on the element.
`
            }
        }
    }
};

export default meta;
type Story = StoryObj<TextareaArgs>;

const areaIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-textarea') as OnyksTextarea;
const textareaOf = (el: OnyksTextarea) => el.shadowRoot!.querySelector('textarea')!;

export const Base: Story = {
    args: { help: 'Markdown is not supported.' },
    play: async ({ canvasElement, args }) =>
    {
        const el = areaIn(canvasElement);
        const textarea = textareaOf(el);

        await expect(textarea).toHaveAccessibleName('Message');
        await expect(textarea).toHaveAccessibleDescription('Markdown is not supported.');

        await userEvent.type(textarea, 'Hi!');
        await expect(el.value).toBe('Hi!');
        await expect(args.onInput).toHaveBeenCalledTimes(3);

        el.value = '';
        (args.onInput as ReturnType<typeof fn>).mockClear();
    }
};

export const Counter: Story = {
    name: 'Character counter',
    args: { label: 'Bio', counter: true, maxlength: 160, value: 'Mathematician and writer.' },
    play: async ({ canvasElement }) =>
    {
        const el = areaIn(canvasElement);
        await expect(el.shadowRoot!.querySelector('[part="counter"]')).toHaveTextContent('25 / 160');
    }
};

export const AutoResize: Story = {
    name: 'Growing with the text',
    args: { resize: 'auto', rows: 2, value: 'Type more lines –\nthe field gets taller\nby itself.' }
};

export const States: Story = {
    parameters: { controls: { include: ['size', 'rows'] } },
    args: { rows: 2 },
    render: (a) => html`
        <div style="display: grid; gap: 16px; max-width: 480px;">
            <onyks-textarea size=${a.size} rows=${a.rows} label="With a hint" help="Visible only to the team."></onyks-textarea>
            <onyks-textarea size=${a.size} rows=${a.rows} label="Description" value="Too short" error error-text="Write at least 30 characters."></onyks-textarea>
            <onyks-textarea size=${a.size} rows=${a.rows} label="Read only" value="This note was archived." readonly></onyks-textarea>
            <onyks-textarea size=${a.size} rows=${a.rows} label="Disabled" value="Not editable" disabled></onyks-textarea>
        </div>
    `
};

export const Sizes: Story = {
    parameters: { controls: { include: ['rows'] } },
    args: { rows: 2 },
    render: (a) => html`
        <div style="display: grid; gap: 16px; max-width: 480px;">
            ${OnyksSchemas.size.map((size) => html`
                <onyks-textarea size=${size} rows=${a.rows} label="Size ${size}" value="Text"></onyks-textarea>
            `)}
        </div>
    `
};

export const InForm: Story = {
    name: 'In a form',
    parameters: { controls: { disable: true } },
    render: () => html`
        <form
            style="display: grid; gap: 16px; max-width: 480px; justify-items: start;"
            @submit=${(e: SubmitEvent) =>
            {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                form.dataset.submitted = String(new FormData(form).get('feedback'));
            }}
        >
            <onyks-textarea name="feedback" label="Feedback" required minlength="10" counter maxlength="200"></onyks-textarea>
            <onyks-button type="submit">Send</onyks-button>
        </form>
    `,
    play: async ({ canvasElement }) =>
    {
        const form = canvasElement.querySelector('form')!;
        const el = areaIn(canvasElement);

        await expect(form.checkValidity()).toBe(false);
        form.requestSubmit();
        await waitFor(() => expect(textareaOf(el)).toHaveAttribute('aria-invalid', 'true'));

        await userEvent.type(textareaOf(el), 'Great product!');
        await expect(form.checkValidity()).toBe(true);

        form.requestSubmit();
        await waitFor(() => expect(form.dataset.submitted).toBe('Great product!'));

        form.reset();
        await waitFor(() => expect(el.value).toBe(''));
    }
};
