import { LitElement, css, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

const CHECK_ICON = 'F272'; // check2

export interface OnyksSelectChangeDetail
{
    value: string | string[];
    option: OnyksSelectOption;
    selected: boolean;
}

const setAria = (el: Element, name: string, value: string | null) =>
{
    if (value === null)
    {
        el.removeAttribute(name);
    }
    else
    {
        el.setAttribute(name, value);
    }
};

@customElement('onyks-select-option')
export class OnyksSelectOption extends LitElement
{
    @property({ type: Boolean, reflect: true })
    selected = false;

    @property({ type: Boolean, reflect: true })
    disabled = false;

    // empty = the option's text
    @property({ type: String, reflect: true })
    value = '';

    get optionValue()
    {
        return this.value || (this.textContent ?? '').trim();
    }

    get label()
    {
        return (this.textContent ?? '').trim();
    }

    connectedCallback()
    {
        super.connectedCallback();
        setAria(this, 'role', this.getAttribute('role') ?? 'option');
    }

    protected updated(changed: PropertyValues<this>)
    {
        if (changed.has('selected'))
        {
            setAria(this, 'aria-selected', String(this.selected));
        }

        if (changed.has('disabled'))
        {
            setAria(this, 'aria-disabled', this.disabled ? 'true' : null);
        }
    }

    render()
    {
        return html`
            <span class="label" part="label"><slot></slot></span>
            <span class="check onyks-icon" part="check" aria-hidden="true">${OnyksIcons.char(CHECK_ICON)}</span>
        `;
    }

    static styles = [OnyksIcons.style, css`
        :host
        {
            display: flex;
            align-items: center;
            gap: 0.5em;
            padding: 0.5em 0.75em;
            border-radius: var(--onyks-radius-md, 6px);
            cursor: pointer;
            user-select: none;
            outline: none;
            transition: background-color 0.12s ease;
        }

        .label
        {
            flex: 1;
            min-width: 0;
            overflow-wrap: anywhere;
        }

        .check
        {
            visibility: hidden;
            color: var(--onyks-accent);
        }

        :host(:hover)
        {
            background: var(--onyks-surface-1-hover);
        }

        :host([selected])
        {
            background: color-mix(in srgb, var(--onyks-accent) 16%, transparent);
        }

        :host([selected]) .check
        {
            visibility: visible;
        }

        :host(:focus-visible)
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: -2px;
        }

        :host([disabled])
        {
            opacity: 0.5;
            cursor: not-allowed;
        }

        :host([disabled]:hover)
        {
            background: none;
        }
    `];
}

@customElement('onyks-select')
export class OnyksSelect extends LitElement
{
    static formAssociated = true;

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: Boolean, reflect: true })
    multiple = false;

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: Boolean, reflect: true })
    readonly = false;

    @property({ type: Boolean, reflect: true })
    required = false;

    @property({ type: Boolean, reflect: true })
    deselectable = false;

    @property({ type: String, reflect: true })
    name = '';

    @property({ type: String })
    label = 'Options';

    @property({ type: Number, attribute: 'scroll-threshold' })
    scrollThreshold = 0;

    private _internals = this.attachInternals();
    private _active: OnyksSelectOption | null = null;
    private _anchor: OnyksSelectOption | null = null;
    private _defaults: OnyksSelectOption[] = [];
    private _typed = '';
    private _typedTimer?: ReturnType<typeof setTimeout>;
    private _atEnd = false;

    get options(): OnyksSelectOption[]
    {
        return Array.from(this.querySelectorAll('onyks-select-option'));
    }

    get selectedOptions(): OnyksSelectOption[]
    {
        return this.options.filter((o) => o.selected);
    }

    get value(): string | string[]
    {
        const values = this.getSelectedItems();
        return this.multiple ? values : values[0] ?? '';
    }

    set value(value: string | string[])
    {
        const wanted = new Set(Array.isArray(value) ? value : [value]);
        let found = false;

        this.options.forEach((o) =>
        {
            const match = wanted.has(o.optionValue) && (this.multiple || !found);
            found ||= match;
            o.selected = match;
        });

        this._syncForm();
    }

    getSelectedItems(): string[]
    {
        return this.selectedOptions.map((o) => o.optionValue);
    }

    selectAll()
    {
        if (this.multiple)
        {
            this.options.filter((o) => !o.disabled).forEach((o) => (o.selected = true));
            this._syncForm();
        }
    }

    clearSelection()
    {
        this.options.forEach((o) => (o.selected = false));
        this._syncForm();
    }

    connectedCallback()
    {
        super.connectedCallback();
        setAria(this, 'role', this.getAttribute('role') ?? 'listbox');
        this.addEventListener('click', this._handleClick);
        this.addEventListener('keydown', this._handleKeydown);
        this.addEventListener('focusin', this._handleFocusIn);
    }

    disconnectedCallback()
    {
        super.disconnectedCallback();
        this.removeEventListener('click', this._handleClick);
        this.removeEventListener('keydown', this._handleKeydown);
        this.removeEventListener('focusin', this._handleFocusIn);
        clearTimeout(this._typedTimer);
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('multiple') && !this.multiple)
        {
            this.selectedOptions.slice(1).forEach((o) => (o.selected = false));
        }

        setAria(this, 'aria-multiselectable', String(this.multiple));
        setAria(this, 'aria-disabled', this.disabled ? 'true' : null);
        setAria(this, 'aria-readonly', this.readonly ? 'true' : null);
        setAria(this, 'aria-required', this.required ? 'true' : null);
        setAria(this, 'aria-label', this.getAttribute('aria-labelledby') ? null : this.label);
    }

    protected updated()
    {
        this._syncOptions();
        this._syncForm();
    }

    formResetCallback()
    {
        this.options.forEach((o) => (o.selected = this._defaults.includes(o)));
        this._syncForm();
    }

    formDisabledCallback(disabled: boolean)
    {
        this.disabled = disabled;
    }

    private _handleSlotChange = () =>
    {
        if (!this._defaults.length)
        {
            this._defaults = this.selectedOptions;
        }

        if (!this.multiple)
        {
            this.selectedOptions.slice(1).forEach((o) => (o.selected = false));
        }

        this._syncOptions();
        this._syncForm();
    };

    // one tab stop: the active option (roving tabindex)
    private _syncOptions()
    {
        const options = this.options;
        const enabled = options.filter((o) => !o.disabled);

        if (!this._active || !options.includes(this._active) || this._active.disabled)
        {
            this._active = enabled.find((o) => o.selected) ?? enabled[0] ?? null;
        }

        options.forEach((o) => (o.tabIndex = !this.disabled && o === this._active ? 0 : -1));
    }

    private _syncForm()
    {
        const values = this.getSelectedItems();

        if (this.name && values.length)
        {
            const data = new FormData();
            values.forEach((v) => data.append(this.name, v));
            this._internals.setFormValue(data);
        }
        else
        {
            this._internals.setFormValue(null);
        }

        const anchor = this._active ?? undefined;

        if (this.required && !values.length)
        {
            this._internals.setValidity({ valueMissing: true }, 'Please select an option.', anchor);
        }
        else
        {
            this._internals.setValidity({});
        }
    }

    private _emit(option: OnyksSelectOption)
    {
        this._syncForm();
        this.dispatchEvent(new CustomEvent<OnyksSelectChangeDetail>('change', {
            detail: { value: this.value, option, selected: option.selected },
            bubbles: true,
            composed: true
        }));
    }

    private get _interactive()
    {
        return !this.disabled && !this.readonly;
    }

    // multiple: toggles; single: selects (or clears with `deselectable`)
    private _choose(option: OnyksSelectOption)
    {
        if (!this._interactive || option.disabled)
        {
            return;
        }

        if (this.multiple)
        {
            option.selected = !option.selected;
        }
        else if (option.selected)
        {
            if (!this.deselectable)
            {
                return;
            }

            option.selected = false;
        }
        else
        {
            this.options.forEach((o) => (o.selected = o === option));
        }

        this._anchor = option;
        this._emit(option);
    }

    private _selectRange(to: OnyksSelectOption)
    {
        const options = this.options;
        const from = this._anchor && options.includes(this._anchor) ? this._anchor : to;
        const [a, b] = [options.indexOf(from), options.indexOf(to)].sort((x, y) => x - y);
        options.forEach((o, i) => (o.selected = i >= a && i <= b && !o.disabled));
        this._emit(to);
    }

    private _focus(option: OnyksSelectOption)
    {
        this._active = option;
        this._syncOptions();
        option.focus();
        option.scrollIntoView({ block: 'nearest' });
    }

    private _optionFrom(e: Event)
    {
        return e.composedPath().find((n): n is OnyksSelectOption => n instanceof OnyksSelectOption && this.contains(n)) ?? null;
    }

    private _handleFocusIn = (e: FocusEvent) =>
    {
        const option = this._optionFrom(e);

        if (option && option !== this._active)
        {
            this._active = option;
            this._syncOptions();
        }
    };

    private _handleClick = (e: MouseEvent) =>
    {
        const option = this._optionFrom(e);

        if (!option || option.disabled || this.disabled)
        {
            return;
        }

        this._focus(option);

        if (!this._interactive)
        {
            return;
        }

        if (this.multiple && e.shiftKey)
        {
            this._selectRange(option);
        }
        else
        {
            // in a multiple list a plain click toggles, so it also works on touch screens
            this._choose(option);
        }
    };

    private _handleKeydown = (e: KeyboardEvent) =>
    {
        if (this.disabled)
        {
            return;
        }

        const enabled = this.options.filter((o) => !o.disabled);

        if (!enabled.length)
        {
            return;
        }

        const index = this._active ? enabled.indexOf(this._active) : -1;
        let next: OnyksSelectOption | undefined;

        switch (e.key)
        {
            case 'ArrowDown': next = enabled[Math.min(enabled.length - 1, index + 1)]; break;
            case 'ArrowUp': next = enabled[Math.max(0, index - 1)]; break;
            case 'Home': next = enabled[0]; break;
            case 'End': next = enabled[enabled.length - 1]; break;
            case ' ':
            case 'Enter':
                e.preventDefault();

                if (this._active)
                {
                    this._choose(this._active);
                }

                return;
            case 'a':
            case 'A':
                if ((e.ctrlKey || e.metaKey) && this.multiple && this._interactive)
                {
                    e.preventDefault();
                    const all = enabled.every((o) => o.selected);
                    enabled.forEach((o) => (o.selected = !all));
                    this._emit(this._active ?? enabled[0]);
                    return;
                }
                break;
        }

        if (!next && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)
        {
            next = this._typeAhead(e.key, enabled, index);
        }

        if (!next)
        {
            return;
        }

        e.preventDefault();
        this._focus(next);

        if (!this._interactive)
        {
            return;
        }

        if (this.multiple && e.shiftKey)
        {
            this._selectRange(next);
        }
        else if (!this.multiple && !next.selected)
        {
            // a single list follows the focus, like the native <select>
            this._choose(next);
        }
    };

    private _typeAhead(key: string, enabled: OnyksSelectOption[], index: number)
    {
        clearTimeout(this._typedTimer);
        this._typed += key.toLowerCase();
        this._typedTimer = setTimeout(() => (this._typed = ''), 600);

        const ordered = [...enabled.slice(index + 1), ...enabled.slice(0, index + 1)];
        return ordered.find((o) => o.label.toLowerCase().startsWith(this._typed))
            ?? ordered.find((o) => o.label.toLowerCase().startsWith(key.toLowerCase()));
    }

    private _handleScroll = (e: Event) =>
    {
        const el = e.target as HTMLElement;
        const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight <= this.scrollThreshold + 1;

        if (atEnd && !this._atEnd)
        {
            this.dispatchEvent(new CustomEvent('scroll-end', { bubbles: true, composed: true }));
        }

        this._atEnd = atEnd;
    };

    render()
    {
        return html`
            <div class="content onyks-scroll" part="base" @scroll=${this._handleScroll}>
                <slot @slotchange=${this._handleSlotChange}></slot>
            </div>
        `;
    }

    static styles = [css`
        :host
        {
            display: block;
            box-sizing: border-box;
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-lg, 10px);
            background: var(--onyks-surface-1);
            color: var(--onyks-on-surface);
            font-family: var(--onyks-font);
        }

        .content
        {
            display: flex;
            flex-direction: column;
            gap: 2px;
            box-sizing: border-box;
            max-height: var(--onyks-select-max-height, 320px);
            padding: var(--onyks-spacing-sm, 4px);
            overflow-y: auto;
            overscroll-behavior: contain;
            scrollbar-gutter: stable;
        }

        :host([readonly]) ::slotted(onyks-select-option)
        {
            cursor: default;
        }

        :host([disabled])
        {
            opacity: 0.55;
        }

        :host([disabled]) ::slotted(onyks-select-option)
        {
            cursor: not-allowed;
            pointer-events: none;
        }
    `, OnyksStyles.size(), OnyksStyles.scroll('.content')];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-select': OnyksSelect,
        'onyks-select-option': OnyksSelectOption
    }
}
