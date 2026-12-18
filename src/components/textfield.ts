import { css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { OnyksField } from '../utils/field';
import { OnyksIcons } from '../utils/icons';
import { OnyksStyles } from '../utils/styles';

export interface TextfieldOption
{
    label: string;
    value: unknown;
}

export type OnyksTextfieldType = 'text' | 'email' | 'password' | 'number' | 'search' | 'tel' | 'url';

@customElement('onyks-textfield')
export class OnyksTextfield extends OnyksField
{
    @property({ type: String, reflect: true })
    type: OnyksTextfieldType = 'text';

    @property({ type: String, reflect: true })
    icon = '';

    @property({ type: Boolean, reflect: true })
    clearable = false;

    @property({ type: Boolean, reflect: true, attribute: 'password-toggle' })
    passwordToggle = false;

    @property({ type: String, reflect: true })
    pattern?: string;

    @property({ type: String, reflect: true })
    min?: string;

    @property({ type: String, reflect: true })
    max?: string;

    @property({ type: String, reflect: true })
    step?: string;

    @property({ type: String, reflect: true })
    autocomplete?: string;

    @property({ type: Boolean, reflect: true })
    dropdown = false;

    @property({ attribute: false })
    options: TextfieldOption[] = [];

    @property({ type: Number, attribute: 'scroll-threshold' })
    scrollThreshold = 8;

    @query('input')
    private _input?: HTMLInputElement;

    @state()
    private _open = false;

    @state()
    private _activeIndex = -1;

    @state()
    private _passwordVisible = false;

    private _scrolledToEnd = false;
    private _movedByKeyboard = false;

    protected get _control()
    {
        return this._input ?? null;
    }

    clear()
    {
        if (!this.value)
        {
            return;
        }

        this.value = '';
        this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
        this._onChange();
        this.dispatchEvent(new CustomEvent('clear', { bubbles: true, composed: true }));
        this._input?.focus();
    }

    render()
    {
        const glyph = OnyksIcons.char(this.icon);
        const disabled = this._isDisabled;
        const listVisible = this._isListVisible;
        const type = this.type === 'password' && this._passwordVisible ? 'text' : this.type;
        const showClear = this.clearable && !!this.value && !disabled && !this.readonly;

        return html`
            ${this._renderLabel()}
            <div part="control" class="control ${this._showError ? 'invalid' : ''} ${disabled ? 'disabled' : ''}">
                ${glyph ? html`<span part="icon" class="icon onyks-icon" aria-hidden="true">${glyph}</span>` : nothing}
                <input
                    id="control"
                    part="input"
                    type=${type}
                    .value=${live(this.value)}
                    placeholder=${ifDefined(this.placeholder || undefined)}
                    pattern=${ifDefined(this.pattern)}
                    min=${ifDefined(this.min)}
                    max=${ifDefined(this.max)}
                    step=${ifDefined(this.step)}
                    minlength=${ifDefined(this.minlength || undefined)}
                    maxlength=${ifDefined(this.maxlength || undefined)}
                    autocomplete=${ifDefined(this.dropdown ? 'off' : this.autocomplete)}
                    ?disabled=${disabled}
                    ?readonly=${this.readonly}
                    ?required=${this.required}
                    aria-invalid=${this._showError ? 'true' : 'false'}
                    aria-describedby=${this._describedBy()}
                    role=${this.dropdown ? 'combobox' : nothing}
                    aria-autocomplete=${this.dropdown ? 'list' : nothing}
                    aria-controls=${this.dropdown ? 'listbox' : nothing}
                    aria-expanded=${this.dropdown ? String(listVisible) : nothing}
                    aria-activedescendant=${listVisible && this._activeIndex >= 0 ? `option-${this._activeIndex}` : nothing}
                    @input=${this._handleInput}
                    @change=${this._onChange}
                    @focus=${this._handleFocus}
                    @click=${this._handleFocus}
                    @blur=${this._handleBlur}
                    @keydown=${this._handleKeydown}
                />
                ${showClear
                    ? html`
                        <button part="clear" class="action" type="button" tabindex="-1" aria-label="Clear" @click=${this.clear}>
                            <span class="onyks-icon" aria-hidden="true">${OnyksIcons.char('F62A')}</span>
                        </button>
                    `
                    : nothing}
                ${this.type === 'password' && this.passwordToggle
                    ? html`
                        <button
                            part="password-toggle"
                            class="action"
                            type="button"
                            aria-label=${this._passwordVisible ? 'Hide password' : 'Show password'}
                            aria-pressed=${String(this._passwordVisible)}
                            ?disabled=${disabled}
                            @click=${() => (this._passwordVisible = !this._passwordVisible)}
                        >
                            <span class="onyks-icon" aria-hidden="true">${OnyksIcons.char(this._passwordVisible ? 'F340' : 'F341')}</span>
                        </button>
                    `
                    : nothing}
                ${listVisible ? this._renderList() : nothing}
            </div>
            ${this._renderFooter()}
        `;
    }

    private _renderList()
    {
        return html`
            <ul
                id="listbox"
                part="listbox"
                class="listbox"
                role="listbox"
                aria-label=${ifDefined(this.label || undefined)}
                @mousedown=${(e: Event) => e.preventDefault()}
                @scroll=${this._handleListScroll}
            >
                ${this.options.map((option, index) => html`
                    <li
                        id="option-${index}"
                        part="option"
                        class="option ${index === this._activeIndex ? 'active' : ''}"
                        role="option"
                        aria-selected=${index === this._activeIndex ? 'true' : 'false'}
                        @mouseenter=${() => (this._activeIndex = index)}
                        @click=${() => this._selectOption(option)}
                    >${option.label}</li>
                `)}
            </ul>
        `;
    }

    private get _isListVisible()
    {
        return this.dropdown && this._open && !this._isDisabled && !this.readonly && this.options.length > 0;
    }

    private _handleInput(e: Event)
    {
        this._onInput(e);

        if (this.dropdown)
        {
            this._open = true;
            this._activeIndex = -1;
        }
    }

    private _handleFocus()
    {
        if (this.dropdown)
        {
            this._open = true;
        }
    }

    private _handleBlur()
    {
        this._onBlur();
        this._close();
    }

    private _close()
    {
        this._open = false;
        this._activeIndex = -1;
    }

    private _handleKeydown(e: KeyboardEvent)
    {
        if (!this.dropdown || this.readonly)
        {
            return;
        }

        const lastIndex = this.options.length - 1;

        switch (e.key)
        {
            case 'ArrowDown':
                e.preventDefault();
                this._open = true;
                this._movedByKeyboard = true;
                this._activeIndex = this._activeIndex >= lastIndex ? 0 : this._activeIndex + 1;
                break;

            case 'ArrowUp':
                e.preventDefault();
                this._open = true;
                this._movedByKeyboard = true;
                this._activeIndex = this._activeIndex <= 0 ? lastIndex : this._activeIndex - 1;
                break;

            case 'Enter':
                if (this._isListVisible && this._activeIndex >= 0)
                {
                    e.preventDefault();
                    this._selectOption(this.options[this._activeIndex]);
                }
                break;

            case 'Escape':
                if (this._isListVisible)
                {
                    e.preventDefault();
                    e.stopPropagation();
                    this._close();
                }
                break;
        }
    }

    private _selectOption(option: TextfieldOption)
    {
        this.value = option.label;
        this._close();
        this.dispatchEvent(new CustomEvent('option-selected', { detail: option, bubbles: true, composed: true }));
        this._onChange();
    }

    private _handleListScroll(e: Event)
    {
        const list = e.currentTarget as HTMLElement;
        const atEnd = list.scrollHeight - list.scrollTop - list.clientHeight <= this.scrollThreshold;

        if (atEnd && !this._scrolledToEnd)
        {
            this.dispatchEvent(new CustomEvent('scroll-end', { bubbles: true, composed: true }));
        }

        this._scrolledToEnd = atEnd;
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('options'))
        {
            this._scrolledToEnd = false;
            this._activeIndex = Math.min(this._activeIndex, this.options.length - 1);
        }
    }

    protected updated(changed: PropertyValues<this>)
    {
        super.updated(changed);

        if (changed.has('_activeIndex' as keyof OnyksTextfield) && this._movedByKeyboard)
        {
            this._movedByKeyboard = false;
            this.renderRoot.querySelector(`#option-${this._activeIndex}`)?.scrollIntoView({ block: 'nearest' });
        }
    }

    static styles = [OnyksField.fieldStyles, OnyksIcons.style, OnyksStyles.scroll('.listbox'), css`
        :host
        {
            width: 240px;
        }

        /* the same height as onyks-button of the same size; the input fills it, so a click anywhere focuses it */
        .control
        {
            min-height: var(--field-height);
        }

        input
        {
            align-self: stretch;
            padding-top: 0;
            padding-bottom: 0;
        }

        .icon
        {
            margin-left: var(--field-padding-x);
            margin-right: calc(var(--field-padding-x) * -0.5);
            opacity: 0.7;
        }

        .action
        {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            margin: 0 calc(var(--field-padding-x) * 0.5) 0 0;
            padding: 4px;
            border: none;
            border-radius: var(--onyks-radius-sm);
            background: transparent;
            color: inherit;
            font-size: 0.9em;
            opacity: 0.7;
            cursor: pointer;
        }

        .action:hover
        {
            opacity: 1;
            background: var(--onyks-surface-1-hover);
        }

        .action:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            opacity: 1;
        }

        .action + .action
        {
            margin-left: calc(var(--field-padding-x) * -0.5);
        }

        input[type="search"]::-webkit-search-cancel-button
        {
            display: none;
        }

        .listbox
        {
            position: absolute;
            top: calc(100% + 4px);
            left: -1px;
            right: -1px;
            z-index: 1000;
            box-sizing: border-box;
            max-height: var(--onyks-textfield-list-height, 240px);
            overflow-y: auto;
            margin: 0;
            padding: 4px;
            list-style: none;
            background: var(--onyks-surface-1);
            color: var(--onyks-on-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-md);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        }

        .option
        {
            padding: var(--field-padding-y) var(--field-padding-x);
            border-radius: var(--onyks-radius-sm);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            cursor: pointer;
        }

        .option.active
        {
            background: var(--onyks-surface-1-hover);
        }
    `];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-textfield': OnyksTextfield;
    }
}
