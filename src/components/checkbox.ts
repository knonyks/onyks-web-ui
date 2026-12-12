import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import type { OnyksSize } from '../utils/schemas';

@customElement('onyks-checkbox')
export class OnyksCheckbox extends LitElement
{
    static formAssociated = true;
    static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

    @property({ type: Boolean, reflect: true })
    checked = false;

    @property({ type: Boolean, reflect: true })
    indeterminate = false;

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: Boolean, reflect: true })
    required = false;

    @property({ type: String, reflect: true })
    name = '';

    @property({ type: String })
    value = 'on';

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    label = '';

    @query('input')
    private _input!: HTMLInputElement;

    @state()
    private _formDisabled = false;

    @state()
    private _hasLabel = false;

    private _internals: ElementInternals;
    private _defaultChecked?: boolean;

    constructor()
    {
        super();
        this._internals = this.attachInternals();
    }

    connectedCallback()
    {
        super.connectedCallback();
        this._defaultChecked ??= this.hasAttribute('checked');
    }

    formResetCallback()
    {
        this.checked = this._defaultChecked ?? false;
        this.indeterminate = false;
    }

    formDisabledCallback(disabled: boolean)
    {
        this._formDisabled = disabled;
    }

    click()
    {
        this._input?.click();
    }

    protected firstUpdated()
    {
        this._updateLabel(this.shadowRoot!.querySelector('slot')!);
    }

    protected updated(changed: PropertyValues<this>)
    {
        if (changed.has('checked') || changed.has('value') || changed.has('required'))
        {
            this._internals.setFormValue(this.checked ? this.value : null);

            if (this.required && !this.checked)
            {
                this._internals.setValidity({ valueMissing: true }, 'Please tick this box to continue.', this._input);
            }
            else
            {
                this._internals.setValidity({});
            }
        }
    }

    private _updateLabel(slot: HTMLSlotElement)
    {
        this._hasLabel = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || !!n.textContent?.trim());
    }

    private _handleChange(e: Event)
    {
        e.stopPropagation();
        this.checked = this._input.checked;
        this.indeterminate = false;

        this.dispatchEvent(new CustomEvent('change', {
            detail: { checked: this.checked },
            bubbles: true,
            composed: true
        }));
    }

    render()
    {
        return html`
            <label part="base" class=${this._hasLabel ? '' : 'no-label'}>
                <input
                    type="checkbox"
                    part="control"
                    .checked=${this.checked}
                    .indeterminate=${this.indeterminate}
                    ?disabled=${this.disabled || this._formDisabled}
                    ?required=${this.required}
                    aria-label=${this.label || nothing}
                    @change=${this._handleChange}
                />
                <span class="label" part="label">
                    <slot @slotchange=${(e: Event) => this._updateLabel(e.target as HTMLSlotElement)}></slot>
                </span>
            </label>
        `;
    }

    static styles = css`
        :host
        {
            display: inline-flex;
            vertical-align: middle;
            color: var(--onyks-on-surface);
            font-family: var(--onyks-font);
            --cb-size: var(--onyks-size-md);
            --cb-mark-size: var(--onyks-size-md);
            --cb-font-size: var(--onyks-size-md);
        }

        :host([size="s"])
        {
            --cb-size: var(--onyks-size-sm);
            --cb-mark-size: var(--onyks-size-sm);
            --cb-font-size: var(--onyks-size-sm);
        }

        :host([size="m"])
        {
            --cb-size: var(--onyks-size-md);
            --cb-mark-size: var(--onyks-size-md);
            --cb-font-size: var(--onyks-size-md);
        }

        :host([size="l"])
        {
            --cb-size: var(--onyks-size-lg);
            --cb-mark-size: var(--onyks-size-lg);
            --cb-font-size: var(--onyks-size-lg);
        }

        :host([size="xl"])
        {
            --cb-size: var(--onyks-size-xl);
            --cb-mark-size: var(--onyks-size-xl);
            --cb-font-size: var(--onyks-size-xl);
        }

        label
        {
            display: inline-flex;
            align-items: center;
            gap: 0.5em;
            font-size: var(--cb-font-size);
            line-height: 1.3;
            cursor: pointer;
            user-select: none;
        }

        label.no-label .label
        {
            display: none;
        }

        input[type="checkbox"]
        {
            appearance: none;
            box-sizing: border-box;
            background-color: var(--onyks-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-sm);

            margin: 0;
            width: var(--cb-size);
            height: var(--cb-size);

            display: inline-grid;
            place-content: center;
            cursor: pointer;
            transition: border-color 0.2s ease, background-color 0.2s ease;
            flex-shrink: 0;
        }

        input[type="checkbox"]:disabled,
        label:has(input:disabled)
        {
            cursor: not-allowed;
        }

        input[type="checkbox"]:disabled,
        label:has(input:disabled) .label
        {
            opacity: 0.6;
        }

        label:hover input[type="checkbox"]:not(:disabled)
        {
            border-color: var(--onyks-accent);
        }

        input[type="checkbox"]:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: 2px;
        }

        input[type="checkbox"]::before
        {
            content: "";
            width: var(--cb-mark-size);
            height: var(--cb-mark-size);
            transform: scale(0);
            transition: 120ms transform ease-in-out;
            background-color: var(--onyks-accent);
            transform-origin: center;
            clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
        }

        input[type="checkbox"]:checked::before,
        input[type="checkbox"]:indeterminate::before
        {
            transform: scale(1);
        }

        input[type="checkbox"]:indeterminate::before
        {
            clip-path: polygon(15% 40%, 85% 40%, 85% 60%, 15% 60%);
        }

        input[type="checkbox"]:checked,
        input[type="checkbox"]:indeterminate
        {
            border-color: var(--onyks-accent);
        }

        @media (prefers-reduced-motion: reduce)
        {
            input[type="checkbox"]::before
            {
                transition: none;
            }
        }
    `;
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-checkbox': OnyksCheckbox
    }
}
