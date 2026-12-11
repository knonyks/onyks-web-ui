import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksCheckbox } from '../components/checkbox';

type CheckboxArgs = {
    label: string;
    checked: boolean;
    indeterminate: boolean;
    disabled: boolean;
    required: boolean;
    size: string;
    onChange: (e: Event) => void;
};

const code = (a: Partial<CheckboxArgs>) =>
{
    const attrs = [
        a.checked ? 'checked' : '',
        a.indeterminate ? 'indeterminate' : '',
        a.disabled ? 'disabled' : '',
        a.required ? 'required' : '',
        a.size && a.size !== 'm' ? `size="${a.size}"` : ''
    ].filter(Boolean).join(' ');

    return `<onyks-checkbox${attrs ? ' ' + attrs : ''}>${a.label ?? ''}</onyks-checkbox>`;
};

const meta: Meta<CheckboxArgs> = {
    title: 'ONYKS WebUI/Checkbox',
    component: 'onyks-checkbox',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-checkbox
            ?checked=${a.checked}
            ?indeterminate=${a.indeterminate}
            ?disabled=${a.disabled}
            ?required=${a.required}
            size=${a.size}
            @change=${(e: CustomEvent) =>
            {
                // eslint-disable-next-line no-console
                console.log('change', e.detail);
                a.onChange(e);
            }}
        >${a.label}</onyks-checkbox>
    `,
    argTypes: {
        label: { description: 'Label text (default slot). Clicking it toggles the checkbox.', control: 'text', table: { category: 'slots' } },
        checked: { control: 'boolean', table: { category: 'properties' } },
        indeterminate: { description: 'Partly checked (a dash), e.g. for "select all" when only some items are selected. Cleared on click.', control: 'boolean', table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        required: { description: 'In a form: must be checked before the form can be sent.', control: 'boolean', table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        onChange: { name: 'change', description: 'Toggled by the user. `detail: { checked }`', table: { category: 'events' } }
    },
    args: {
        label: 'Remember me',
        checked: false,
        indeterminate: false,
        disabled: false,
        required: false,
        size: 'm',
        onChange: fn()
    },
    parameters: {
        docs: {
            description: {
                component: 'Checkbox with a clickable label. Works in forms: with `name` it sends `value` (default `on`) when checked.'
            },
            source: {
                transform: (_c: string, ctx: { args: CheckboxArgs }) => code(ctx.args)
            }
        }
    }
};

export default meta;
type Story = StoryObj<CheckboxArgs>;

const checkboxIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-checkbox') as OnyksCheckbox;
const clickCheckbox = (el: Element) => userEvent.click(el.shadowRoot!.querySelector('label')!);

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const el = checkboxIn(canvasElement);

        await clickCheckbox(el);
        await expect(el.checked).toBe(true);
        await expect(args.onChange).toHaveBeenCalledTimes(1);

        await userEvent.keyboard(' ');
        await waitFor(() => expect(el.checked).toBe(false));

        (args.onChange as ReturnType<typeof fn>).mockClear();
    }
};

export const States: Story = {
    parameters: {
        controls: { disable: true },
        docs: {
            source: {
                code: [
                    code({ label: 'Unchecked' }),
                    code({ label: 'Checked', checked: true }),
                    code({ label: 'Indeterminate', indeterminate: true }),
                    code({ label: 'Disabled', disabled: true }),
                    code({ label: 'Disabled and checked', disabled: true, checked: true }),
                    code({ checked: true })
                ].join('\n')
            }
        }
    },
    render: () => html`
        <div style="display: grid; gap: 10px; justify-items: start;">
            <onyks-checkbox>Unchecked</onyks-checkbox>
            <onyks-checkbox checked>Checked</onyks-checkbox>
            <onyks-checkbox indeterminate>Indeterminate</onyks-checkbox>
            <onyks-checkbox disabled>Disabled</onyks-checkbox>
            <onyks-checkbox disabled checked>Disabled and checked</onyks-checkbox>
            <onyks-checkbox checked></onyks-checkbox>
        </div>
    `
};

export const Sizes: Story = {
    parameters: {
        controls: { disable: true },
        docs: { source: { code: OnyksSchemas.size.map((size) => code({ label: `Size ${size}`, checked: true, size })).join('\n') } }
    },
    render: () => html`
        <div style="display: flex; gap: 20px; align-items: center; flex-wrap: wrap;">
            ${OnyksSchemas.size.map((size) => html`<onyks-checkbox checked size=${size}>Size ${size}</onyks-checkbox>`)}
        </div>
    `
};

export const SelectAll: Story = {
    name: 'Select all (indeterminate)',
    parameters: {
        controls: { disable: true },
        docs: { description: { story: 'The top checkbox shows a dash when only some items are checked.' } }
    },
    render: () =>
    {
        const sync = (root: HTMLElement) =>
        {
            const items = Array.from(root.querySelectorAll<OnyksCheckbox>('.item'));
            const all = root.querySelector('.all') as OnyksCheckbox;
            const count = items.filter((i) => i.checked).length;
            all.checked = count === items.length;
            all.indeterminate = count > 0 && count < items.length;
        };

        return html`
            <div
                style="display: grid; gap: 8px; justify-items: start;"
                @change=${(e: Event) =>
                {
                    const root = e.currentTarget as HTMLElement;
                    const target = e.target as OnyksCheckbox;

                    if (target.classList.contains('all'))
                    {
                        root.querySelectorAll<OnyksCheckbox>('.item').forEach((i) => i.checked = target.checked);
                    }

                    sync(root);
                }}
            >
                <onyks-checkbox class="all" indeterminate>All fruit</onyks-checkbox>
                <div style="display: grid; gap: 8px; padding-left: 1.6em;">
                    <onyks-checkbox class="item" checked>Apple</onyks-checkbox>
                    <onyks-checkbox class="item">Banana</onyks-checkbox>
                    <onyks-checkbox class="item">Cherry</onyks-checkbox>
                </div>
            </div>
        `;
    },
    play: async ({ canvasElement }) =>
    {
        const all = canvasElement.querySelector('.all') as OnyksCheckbox;
        await clickCheckbox(all);
        await waitFor(() => expect(Array.from(canvasElement.querySelectorAll<OnyksCheckbox>('.item')).every((i) => i.checked)).toBe(true));
        await expect(all.indeterminate).toBe(false);
    }
};

export const InForm: Story = {
    name: 'In a form',
    parameters: {
        controls: { disable: true },
        docs: {
            source: {
                code: [
                    '<form>',
                    '    <onyks-checkbox name="newsletter" value="yes">Send me the newsletter</onyks-checkbox>',
                    '    <onyks-checkbox name="terms" required>I accept the terms</onyks-checkbox>',
                    '    <onyks-button type="submit">Sign up</onyks-button>',
                    '</form>'
                ].join('\n')
            }
        }
    },
    render: () => html`
        <form
            style="display: grid; gap: 10px; justify-items: start;"
            @submit=${(e: SubmitEvent) =>
            {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                form.dataset.submitted = JSON.stringify(Object.fromEntries(new FormData(form)));
            }}
        >
            <onyks-checkbox name="newsletter" value="yes">Send me the newsletter</onyks-checkbox>
            <onyks-checkbox name="terms" required>I accept the terms</onyks-checkbox>
            <onyks-button type="submit">Sign up</onyks-button>
        </form>
    `,
    play: async ({ canvasElement }) =>
    {
        const form = canvasElement.querySelector('form')!;
        const [newsletter, terms] = Array.from(canvasElement.querySelectorAll('onyks-checkbox'));

        await expect(form.checkValidity()).toBe(false);

        await clickCheckbox(newsletter);
        await clickCheckbox(terms);
        await userEvent.click(canvasElement.querySelector('onyks-button')!);
        await waitFor(() => expect(JSON.parse(form.dataset.submitted ?? '{}')).toEqual({ newsletter: 'yes', terms: 'on' }));
    }
};
