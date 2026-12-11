import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { OnyksIcons } from '../utils/icons';
import { OnyksStyles } from '../utils/styles';
import type { OnyksSize } from '../utils/schemas';

type Ymd = { y: number; m: number; d: number };

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const parse = (value: string | null | undefined): Ymd | null =>
{
    const match = ISO_DATE.exec(value ?? '');

    if (!match)
    {
        return null;
    }

    const y = Number(match[1]);
    const m = Number(match[2]) - 1;
    const d = Number(match[3]);
    const check = new Date(Date.UTC(y, m, d));

    return check.getUTCMonth() === m && check.getUTCDate() === d ? { y, m, d } : null;
};

const toIso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const toUtcDate = (p: Ymd) => new Date(Date.UTC(p.y, p.m, p.d));
const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

const addDays = (iso: string, n: number) =>
{
    const p = parse(iso)!;
    return toIso(p.y, p.m, p.d + n);
};

const addMonths = (iso: string, n: number) =>
{
    const p = parse(iso)!;
    return toIso(p.y, p.m + n, Math.min(p.d, daysInMonth(p.y, p.m + n)));
};

const today = () =>
{
    const now = new Date();
    return toIso(now.getFullYear(), now.getMonth(), now.getDate());
};

type WeekInfoLocale = Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };

@customElement('onyks-calendar')
export class OnyksCalendar extends LitElement
{
    static formAssociated = true;

    @property({ type: String })
    value = '';

    @property({ type: String, reflect: true })
    min = '';

    @property({ type: String, reflect: true })
    max = '';

    @property({ type: String, reflect: true })
    size: OnyksSize = 'l';

    @property({ type: String })
    locale = '';

    @property({ type: Number, attribute: 'first-day-of-week' })
    firstDayOfWeek?: number;

    @property({ type: String })
    placeholder = 'Select date';

    @property({ type: String, reflect: true })
    name = '';

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @state()
    private _focused = today();

    @state()
    private _formDisabled = false;

    private _internals: ElementInternals;
    private _moveFocus = false;

    constructor()
    {
        super();
        this._internals = this.attachInternals();
    }

    get focusedDate()
    {
        return this._focused;
    }

    showDate(date: string)
    {
        if (parse(date))
        {
            this._focused = this._clamp(date);
        }
    }

    formResetCallback()
    {
        this.value = this.getAttribute('value') ?? '';
    }

    formDisabledCallback(disabled: boolean)
    {
        this._formDisabled = disabled;
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('value') && parse(this.value))
        {
            this._focused = this.value;
        }

        if (changed.has('min') || changed.has('max') || changed.has('value'))
        {
            this._focused = this._clamp(this._focused);
        }
    }

    protected updated(changed: PropertyValues<this>)
    {
        if (changed.has('value'))
        {
            this._internals.setFormValue(parse(this.value) ? this.value : null);
        }

        if (this._moveFocus)
        {
            this._moveFocus = false;
            this.shadowRoot!.querySelector<HTMLElement>('.day[tabindex="0"]')?.focus();
        }
    }

    private get _isDisabled()
    {
        return this.disabled || this._formDisabled;
    }

    private get _locale()
    {
        const candidates = [this.locale, document.documentElement.lang, navigator.language, 'en-US'];
        return candidates.find((l) =>
        {
            try
            {
                return !!l && Intl.DateTimeFormat.supportedLocalesOf(l).length > 0;
            }
            catch
            {
                return false;
            }
        })!;
    }

    private get _firstDay()
    {
        if (this.firstDayOfWeek !== undefined && this.firstDayOfWeek !== null && !Number.isNaN(this.firstDayOfWeek))
        {
            return ((Math.trunc(this.firstDayOfWeek) % 7) + 7) % 7;
        }

        const locale = new Intl.Locale(this._locale) as WeekInfoLocale;
        const info = locale.getWeekInfo?.() ?? locale.weekInfo;

        if (info)
        {
            return info.firstDay % 7;
        }

        return locale.region === 'US' || locale.baseName === 'en' ? 0 : 1;
    }

    private _format(date: string, options: Intl.DateTimeFormatOptions)
    {
        return new Intl.DateTimeFormat(this._locale, { ...options, timeZone: 'UTC' }).format(toUtcDate(parse(date)!));
    }

    private _outOfRange(date: string)
    {
        return (!!parse(this.min) && date < this.min) || (!!parse(this.max) && date > this.max);
    }

    private _clamp(date: string)
    {
        if (parse(this.min) && date < this.min)
        {
            return this.min;
        }

        if (parse(this.max) && date > this.max)
        {
            return this.max;
        }

        return date;
    }

    private _showMonth(delta: number)
    {
        this._focused = this._clamp(addMonths(this._focused, delta));
    }

    private _select(date: string)
    {
        if (this._isDisabled || this._outOfRange(date))
        {
            return;
        }

        this._focused = date;

        if (date === this.value)
        {
            return;
        }

        const previous = this.value;
        this.value = date;

        const allowed = this.dispatchEvent(new CustomEvent('change', {
            detail: { value: date },
            bubbles: true,
            composed: true,
            cancelable: true
        }));

        if (!allowed)
        {
            this.value = previous;
        }
    }

    private _onKeyDown(e: KeyboardEvent)
    {
        const weekday = toUtcDate(parse(this._focused)!).getUTCDay();
        const fromWeekStart = (weekday - this._firstDay + 7) % 7;

        const moves: Record<string, () => string> = {
            ArrowLeft: () => addDays(this._focused, -1),
            ArrowRight: () => addDays(this._focused, 1),
            ArrowUp: () => addDays(this._focused, -7),
            ArrowDown: () => addDays(this._focused, 7),
            Home: () => addDays(this._focused, -fromWeekStart),
            End: () => addDays(this._focused, 6 - fromWeekStart),
            PageUp: () => addMonths(this._focused, e.shiftKey ? -12 : -1),
            PageDown: () => addMonths(this._focused, e.shiftKey ? 12 : 1)
        };

        const move = moves[e.key];

        if (move)
        {
            e.preventDefault();
            this._focused = this._clamp(move());
            this._moveFocus = true;
        }
    }

    render()
    {
        const visible = parse(this._focused)!;
        const firstDay = this._firstDay;
        const offset = (toUtcDate({ ...visible, d: 1 }).getUTCDay() - firstDay + 7) % 7;
        const total = daysInMonth(visible.y, visible.m);
        const cells = Math.ceil((offset + total) / 7) * 7;
        const now = today();

        const weeks: (string | null)[][] = [];

        for (let i = 0; i < cells; i++)
        {
            const day = i - offset + 1;
            (weeks[Math.floor(i / 7)] ??= []).push(day >= 1 && day <= total ? toIso(visible.y, visible.m, day) : null);
        }

        const weekdays = Array.from({ length: 7 }, (_, i) => toIso(2024, 0, 7 + ((firstDay + i) % 7)));
        const firstOfMonth = toIso(visible.y, visible.m, 1);
        const lastOfMonth = toIso(visible.y, visible.m, total);
        const disabled = this._isDisabled;
        const selected = parse(this.value) ? this.value : '';

        return html`
            <div class="label" part="label">
                ${selected ? this._format(selected, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : this.placeholder}
            </div>

            <div class="header" part="header">
                <span class="heading" id="heading" aria-live="polite">
                    ${this._format(this._focused, { month: 'long', year: 'numeric' })}
                </span>
                <span class="nav-buttons">
                    <button
                        class="nav onyks-icon"
                        part="nav-button"
                        type="button"
                        aria-label="Previous month"
                        ?disabled=${disabled || (!!parse(this.min) && firstOfMonth <= this.min)}
                        @click=${() => this._showMonth(-1)}
                    >${OnyksIcons.char('F284')}</button>
                    <button
                        class="nav onyks-icon"
                        part="nav-button"
                        type="button"
                        aria-label="Next month"
                        ?disabled=${disabled || (!!parse(this.max) && lastOfMonth >= this.max)}
                        @click=${() => this._showMonth(1)}
                    >${OnyksIcons.char('F285')}</button>
                </span>
            </div>

            <div class="grid" role="grid" aria-labelledby="heading" part="grid" @keydown=${this._onKeyDown}>
                <div role="row">
                    ${weekdays.map((d) => html`
                        <span class="weekday" role="columnheader" aria-label=${this._format(d, { weekday: 'long' })}>
                            ${this._format(d, { weekday: 'narrow' })}
                        </span>
                    `)}
                </div>
                ${weeks.map((week) => html`
                    <div role="row">
                        ${week.map((date) => date === null
                            ? html`<span role="gridcell"></span>`
                            : html`
                                <span role="gridcell" aria-selected=${date === selected ? 'true' : 'false'}>
                                    <button
                                        class="day ${date === selected ? 'selected' : ''}"
                                        part="day${date === selected ? ' day-selected' : ''}${date === now ? ' day-today' : ''}"
                                        type="button"
                                        tabindex=${date === this._focused && !disabled ? '0' : '-1'}
                                        aria-label=${this._format(date, { dateStyle: 'full' })}
                                        aria-current=${date === now ? 'date' : nothing}
                                        ?disabled=${disabled || this._outOfRange(date)}
                                        @click=${() => this._select(date)}
                                    >${parse(date)!.d}</button>
                                </span>
                            `)}
                    </div>
                `)}
            </div>
        `;
    }

    static styles = [css`
        :host
        {
            --_cell: 2.25em;
            --_gap: 0.15em;
            border: 1px solid var(--onyks-surface-1-border);
            display: inline-flex;
            flex-direction: column;
            gap: 0.5em;
            box-sizing: border-box;
            padding: 1em;
            background-color: var(--onyks-surface-1);
            color: var(--onyks-on-surface-1);
            border-radius: var(--onyks-radius-xl, 16px);
            font-family: var(--onyks-font);
            user-select: none;
        }

        :host([disabled])
        {
            opacity: 0.6;
        }

        .label
        {
            font-size: 1.6em;
            padding-bottom: 0.25em;
            border-bottom: 1px solid var(--onyks-surface-1-border);
            white-space: nowrap;
        }

        .header
        {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 0.5em;
        }

        .heading
        {
            font-weight: 600;
            padding-left: 0.25em;
            text-transform: capitalize;
        }

        .nav-buttons
        {
            display: inline-flex;
            gap: var(--_gap);
        }

        .grid
        {
            display: grid;
            grid-template-columns: repeat(7, var(--_cell));
            gap: var(--_gap);
        }

        [role="row"]
        {
            display: contents;
        }

        .weekday
        {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 2em;
            font-size: 0.8em;
            font-weight: 600;
            opacity: 0.65;
            text-transform: uppercase;
        }

        .nav, .day
        {
            all: unset;
            box-sizing: border-box;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            cursor: pointer;
            transition: background-color 0.15s ease;
        }

        .nav
        {
            width: 2em;
            height: 2em;
        }

        .day
        {
            width: var(--_cell);
            height: var(--_cell);
            font-variant-numeric: tabular-nums;
        }

        .nav:hover:not(:disabled), .day:hover:not(:disabled)
        {
            background-color: var(--onyks-surface-1-hover);
        }

        .nav:focus-visible, .day:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: 1px;
        }

        .day[aria-current="date"]
        {
            box-shadow: inset 0 0 0 1px currentColor;
        }

        .day.selected, .day.selected:hover
        {
            background-color: var(--onyks-accent);
            color: var(--onyks-on-accent);
            font-weight: 600;
            box-shadow: none;
        }

        .nav:disabled, .day:disabled
        {
            cursor: not-allowed;
            opacity: 0.35;
        }
    `, OnyksIcons.style, OnyksStyles.size()];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-calendar': OnyksCalendar
    }
}
