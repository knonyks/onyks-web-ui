import { html, nothing } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksCalendar } from '../components/calendar';

type CalendarArgs = {
    value: string;
    min: string;
    max: string;
    size: string;
    locale: string;
    'first-day-of-week': number | undefined;
    disabled: boolean;
    onChange: (e: Event) => void;
};

const code = (a: Partial<CalendarArgs>) =>
{
    const attrs = [
        a.value ? `value="${a.value}"` : '',
        a.min ? `min="${a.min}"` : '',
        a.max ? `max="${a.max}"` : '',
        a.size && a.size !== 'l' ? `size="${a.size}"` : '',
        a.locale ? `locale="${a.locale}"` : '',
        a['first-day-of-week'] !== undefined ? `first-day-of-week="${a['first-day-of-week']}"` : '',
        a.disabled ? 'disabled' : ''
    ].filter(Boolean).join(' ');

    return `<onyks-calendar${attrs ? ' ' + attrs : ''}></onyks-calendar>`;
};

const meta: Meta<CalendarArgs> = {
    title: 'ONYKS WebUI/Calendar',
    component: 'onyks-calendar',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-calendar
            value=${a.value || nothing}
            min=${a.min || nothing}
            max=${a.max || nothing}
            size=${a.size}
            locale=${a.locale || nothing}
            first-day-of-week=${a['first-day-of-week'] ?? nothing}
            ?disabled=${a.disabled}
            @change=${(e: CustomEvent) =>
            {
                // eslint-disable-next-line no-console
                console.log('change', e.detail);
                a.onChange(e);
            }}
        ></onyks-calendar>
    `,
    argTypes: {
        value: { description: 'Selected date, `YYYY-MM-DD`.', control: 'text', table: { category: 'properties' } },
        min: { description: 'Earliest date that can be selected, `YYYY-MM-DD`.', control: 'text', table: { category: 'properties' } },
        max: { description: 'Latest date that can be selected, `YYYY-MM-DD`.', control: 'text', table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        locale: { description: 'Language of month and day names, e.g. `pl-PL`. Defaults to the page `lang`, then the browser language.', control: 'text', table: { category: 'properties' } },
        'first-day-of-week': { description: '`0` Sunday … `6` Saturday. Defaults to the locale\'s first day.', control: { type: 'number', min: 0, max: 6 }, table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        onChange: { name: 'change', description: 'A day was picked. `detail: { value }`. Cancelable: prevent it to keep the old value.', table: { category: 'events' } }
    },
    args: {
        value: '2018-07-22',
        min: '',
        max: '',
        size: 'l',
        locale: 'en-US',
        'first-day-of-week': undefined,
        disabled: false,
        onChange: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
Date picker. Works in forms (\`name\`), with the keyboard and with screen readers.

**Keyboard:** arrows move by day / week, Home / End go to the start / end of the week,
Page Up / Page Down change the month (with Shift: the year), Enter or Space selects.
`
            },
            source: {
                transform: (_c: string, ctx: { args: CalendarArgs }) => code(ctx.args)
            }
        }
    }
};

export default meta;
type Story = StoryObj<CalendarArgs>;

const calendarIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-calendar') as OnyksCalendar;
const day = (el: OnyksCalendar, n: number) =>
    Array.from(el.shadowRoot!.querySelectorAll<HTMLButtonElement>('.day')).find((b) => b.textContent!.trim() === String(n))!;

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const el = calendarIn(canvasElement);

        await userEvent.click(day(el, 15));
        await expect(el.value).toBe('2018-07-15');
        await expect(args.onChange).toHaveBeenCalledTimes(1);

        await userEvent.keyboard('{ArrowRight}{Enter}');
        await waitFor(() => expect(el.value).toBe('2018-07-16'));

        await userEvent.keyboard('{PageDown}');
        await waitFor(() => expect(el.focusedDate).toBe('2018-08-16'));

        el.value = args.value;
        (args.onChange as ReturnType<typeof fn>).mockClear();
    }
};

export const Range: Story = {
    name: 'With min and max',
    args: { value: '2026-12-10', min: '2026-12-05', max: '2026-12-20' },
    play: async ({ canvasElement }) =>
    {
        const el = calendarIn(canvasElement);
        await expect(day(el, 4)).toBeDisabled();
        await expect(day(el, 21)).toBeDisabled();
        await expect(el.shadowRoot!.querySelector('[aria-label="Previous month"]')).toBeDisabled();
    }
};

export const Polish: Story = {
    name: 'Polish (week starts on Monday)',
    args: { locale: 'pl-PL', value: '2026-12-10' }
};

export const InForm: Story = {
    name: 'In a form',
    parameters: {
        controls: { disable: true },
        docs: {
            source: {
                code: [
                    '<form>',
                    '    <onyks-calendar name="date" value="2026-12-10"></onyks-calendar>',
                    '    <onyks-button type="submit">Book</onyks-button>',
                    '</form>'
                ].join('\n')
            }
        }
    },
    render: () => html`
        <form
            style="display: grid; gap: 12px; justify-items: start;"
            @submit=${(e: SubmitEvent) =>
            {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                form.dataset.submitted = JSON.stringify(Object.fromEntries(new FormData(form)));
            }}
        >
            <onyks-calendar name="date" value="2026-12-10"></onyks-calendar>
            <onyks-button type="submit">Book</onyks-button>
        </form>
    `,
    play: async ({ canvasElement }) =>
    {
        const el = calendarIn(canvasElement);
        const form = canvasElement.querySelector('form')!;

        await userEvent.click(day(el, 24));
        await userEvent.click(canvasElement.querySelector('onyks-button')!);
        await waitFor(() => expect(JSON.parse(form.dataset.submitted ?? '{}')).toEqual({ date: '2026-12-24' }));
    }
};

export const Sizes: Story = {
    parameters: {
        controls: { disable: true },
        docs: { source: { code: OnyksSchemas.size.map((size) => code({ value: '2026-12-10', size })).join('\n') } }
    },
    render: () => html`
        <div style="display: flex; gap: 16px; align-items: flex-start; flex-wrap: wrap;">
            ${OnyksSchemas.size.map((size) => html`<onyks-calendar value="2026-12-10" size=${size}></onyks-calendar>`)}
        </div>
    `
};
