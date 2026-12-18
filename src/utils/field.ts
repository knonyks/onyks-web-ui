import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { property, state } from 'lit/decorators.js';
import type { OnyksSize } from './schemas';

type Control = HTMLInputElement | HTMLTextAreaElement;

const VALIDITY_FLAGS = [
    'valueMissing', 'typeMismatch', 'patternMismatch', 'tooLong', 'tooShort',
    'rangeUnderflow', 'rangeOverflow', 'stepMismatch', 'badInput'
] as const;

// shared by onyks-textfield and onyks-textarea: form value, validation, label, help and error text
export abstract class OnyksField extends LitElement
{
    static formAssociated = true;
    static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

    @property({ type: String })
    value = '';

    @property({ type: String, reflect: true })
    name = '';

    @property({ type: String, reflect: true })
    label = '';

    @property({ type: Boolean, reflect: true, attribute: 'hide-label' })
    hideLabel = false;

    @property({ type: String, reflect: true })
    placeholder = '';

    @property({ type: String, reflect: true })
    help = '';

    @property({ type: Boolean, reflect: true })
    error = false;

    @property({ type: String, reflect: true, attribute: 'error-text' })
    errorText = '';

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: Boolean, reflect: true })
    readonly = false;

    @property({ type: Boolean, reflect: true })
    required = false;

    @property({ type: Number, reflect: true })
    minlength?: number;

    @property({ type: Number, reflect: true })
    maxlength?: number;

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @state()
    protected _touched = false;

    @state()
    protected _formDisabled = false;

    // the control's own validity, read after each render
    @state()
    private _nativeMessage = '';

    protected _internals: ElementInternals;

    protected abstract get _control(): Control | null;

    constructor()
    {
        super();
        this._internals = this.attachInternals();
        this.addEventListener('invalid', () => (this._touched = true));
    }

    get form()
    {
        return this._internals.form;
    }

    get validity()
    {
        return this._internals.validity;
    }

    get validationMessage()
    {
        return this._internals.validationMessage;
    }

    checkValidity()
    {
        return this._internals.checkValidity();
    }

    reportValidity()
    {
        this._touched = true;
        return this._internals.reportValidity();
    }

    select()
    {
        this._control?.select();
    }

    formResetCallback()
    {
        this.value = this.getAttribute('value') ?? '';
        this._touched = false;
    }

    formDisabledCallback(disabled: boolean)
    {
        this._formDisabled = disabled;
    }

    formStateRestoreCallback(state: string | File | FormData | null)
    {
        if (typeof state === 'string')
        {
            this.value = state;
        }
    }

    protected get _isDisabled()
    {
        return this.disabled || this._formDisabled;
    }

    protected get _showError()
    {
        return this.error || (this._touched && !!this._nativeMessage);
    }

    protected get _message()
    {
        if (this.error)
        {
            return this.errorText;
        }

        return this._showError ? this.errorText || this._nativeMessage : '';
    }

    protected _onInput(e: Event)
    {
        this.value = (e.target as Control).value;
    }

    // the native change event does not leave the shadow root
    protected _onChange()
    {
        this.dispatchEvent(new Event('change', { bubbles: true }));
    }

    protected _onBlur()
    {
        if (this.value !== (this.getAttribute('value') ?? ''))
        {
            this._touched = true;
        }
    }

    protected updated(changed: PropertyValues)
    {
        super.updated(changed);
        this._syncForm();
    }

    private _syncForm()
    {
        const control = this._control;

        if (!control)
        {
            return;
        }

        this._internals.setFormValue(this.value);

        if (this.error)
        {
            this._internals.setValidity({ customError: true }, this.errorText || 'Invalid value.', control);
            return;
        }

        const flags: ValidityStateFlags = {};

        for (const flag of VALIDITY_FLAGS)
        {
            if (control.validity[flag])
            {
                flags[flag] = true;
            }
        }

        if (Object.keys(flags).length)
        {
            this._internals.setValidity(flags, control.validationMessage, control);
        }
        else
        {
            this._internals.setValidity({});
        }

        this._nativeMessage = Object.keys(flags).length ? control.validationMessage || 'Invalid value.' : '';
    }

    protected _describedBy()
    {
        const ids = [this._message ? 'message' : this.help ? 'help' : '', this._counter() ? 'counter' : ''].filter(Boolean);
        return ids.length ? ids.join(' ') : nothing;
    }

    protected _counter(): string
    {
        return '';
    }

    protected _renderLabel()
    {
        if (!this.label)
        {
            return nothing;
        }

        return html`
            <label part="label" class="label ${this.hideLabel ? 'sr-only' : ''}" for="control">
                ${this.label}${this.required ? html`<span class="required" aria-hidden="true">*</span>` : nothing}
            </label>
        `;
    }

    protected _renderFooter()
    {
        const message = this._message;
        const counter = this._counter();

        if (!message && !this.help && !counter)
        {
            return nothing;
        }

        return html`
            <div class="footer">
                ${message
                    ? html`<span id="message" part="error-text" class="message error-text">${message}</span>`
                    : this.help
                        ? html`<span id="help" part="help" class="message">${this.help}</span>`
                        : html`<span></span>`}
                ${counter ? html`<span id="counter" part="counter" class="counter">${counter}</span>` : nothing}
            </div>
        `;
    }

    static fieldStyles = css`
        :host
        {
            display: inline-flex;
            flex-direction: column;
            gap: 4px;
            box-sizing: border-box;
            vertical-align: top;
            font-family: var(--onyks-font);
            color: var(--onyks-on-surface);
            --field-padding-x: 12px;
            --field-padding-y: 6px;
            --field-font: var(--onyks-size-md);
            --field-height: var(--onyks-control-height-m, 2.5rem);
        }

        :host([size="s"])
        {
            --field-padding-x: 8px;
            --field-padding-y: 4px;
            --field-font: var(--onyks-size-sm);
            --field-height: var(--onyks-control-height-s, 1.875rem);
        }

        :host([size="l"])
        {
            --field-padding-x: 16px;
            --field-padding-y: 10px;
            --field-font: var(--onyks-size-lg);
            --field-height: var(--onyks-control-height-l, 3.125rem);
        }

        :host([size="xl"])
        {
            --field-padding-x: 20px;
            --field-padding-y: 12px;
            --field-font: var(--onyks-size-xl);
            --field-height: var(--onyks-control-height-xl, 3.75rem);
        }

        :host([hidden])
        {
            display: none;
        }

        .label
        {
            font-size: calc(var(--field-font) * 0.875);
            font-weight: 500;
        }

        .required
        {
            margin-left: 2px;
            color: var(--onyks-error);
        }

        .control
        {
            position: relative;
            display: flex;
            align-items: center;
            gap: 6px;
            box-sizing: border-box;
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-md);
            background: var(--onyks-surface-1);
            color: var(--onyks-on-surface-1);
            font-size: var(--field-font);
            transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }

        .control:hover
        {
            border-color: color-mix(in srgb, var(--onyks-surface-1-border), var(--onyks-on-surface-1) 25%);
        }

        .control:focus-within
        {
            border-color: var(--onyks-accent);
            box-shadow: 0 0 0 1px var(--onyks-accent);
        }

        .control.invalid,
        .control.invalid:focus-within
        {
            border-color: var(--onyks-error);
        }

        .control.invalid:focus-within
        {
            box-shadow: 0 0 0 1px var(--onyks-error);
        }

        :host([readonly]) .control
        {
            background: var(--onyks-surface-2, var(--onyks-surface-1));
            border-style: dashed;
        }

        .control.disabled
        {
            opacity: 0.6;
            cursor: not-allowed;
        }

        input,
        textarea
        {
            flex: 1;
            min-width: 0;
            box-sizing: border-box;
            margin: 0;
            border: none;
            outline: none;
            background: transparent;
            color: inherit;
            font: inherit;
            padding: var(--field-padding-y) var(--field-padding-x);
        }

        input::placeholder,
        textarea::placeholder
        {
            color: var(--onyks-surface-1-placeholder, color-mix(in srgb, currentColor 55%, transparent));
            opacity: 1;
        }

        input:disabled,
        textarea:disabled
        {
            cursor: not-allowed;
        }

        .footer
        {
            display: flex;
            justify-content: space-between;
            gap: 8px;
            font-size: calc(var(--field-font) * 0.8);
            color: color-mix(in srgb, var(--onyks-on-surface) 70%, transparent);
        }

        .error-text
        {
            color: var(--onyks-error);
        }

        .counter
        {
            flex-shrink: 0;
            font-variant-numeric: tabular-nums;
        }

        .sr-only
        {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
            white-space: nowrap;
        }
    `;
}
