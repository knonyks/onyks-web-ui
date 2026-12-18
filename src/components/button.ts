import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

export type OnyksButtonVariant = 'solid' | 'outline' | 'ghost';

@customElement('onyks-button')
export class OnyksButton extends LitElement
{
    static formAssociated = true;

    static override shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    background = 'accent';

    @property({ type: String, reflect: true })
    variant: OnyksButtonVariant = 'solid';

    @property({ type: String, reflect: true })
    type: 'button' | 'submit' | 'reset' = 'button';

    @property({ type: String, reflect: true })
    href = '';

    @property({ type: String, reflect: true })
    target = '';

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: Boolean, reflect: true })
    loading = false;

    @property({ type: Boolean, reflect: true })
    animated = false;

    @property({ type: Boolean, reflect: true })
    block = false;

    @property({ type: String, reflect: true })
    icon = '';

    @property({ type: String })
    label = '';

    @property({ type: String, reflect: true })
    name = '';

    @property({ type: String, reflect: true })
    value = '';

    @state() private _hasLabel = true;

    private _internals: ElementInternals;

    private _updateLabel(slot: HTMLSlotElement | null)
    {
        const nodes = slot?.assignedNodes({ flatten: true }) ?? [];
        this._hasLabel = nodes.some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');
        this.toggleAttribute('icon-only', !this._hasLabel);
    }

    private _handleSlotChange(e: Event)
    {
        this._updateLabel(e.target as HTMLSlotElement);
    }

    protected firstUpdated()
    {
        this._updateLabel(this.renderRoot.querySelector('slot'));
    }

    constructor()
    {
        super();
        this._internals = this.attachInternals();
        this.addEventListener('click', this._handleClick, { capture: true });
    }

    private get _inactive()
    {
        return this.disabled || this.loading;
    }

    private _handleClick = (e: MouseEvent) =>
    {
        if (this._inactive)
        {
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
        }

        const form = this._internals.form;

        if (!form || this.href)
        {
            return;
        }

        if (this.type === 'submit')
        {
            const submitter = document.createElement('button');
            submitter.type = 'submit';
            submitter.hidden = true;

            if (this.name)
            {
                submitter.name = this.name;
                submitter.value = this.value;
            }

            form.append(submitter);
            form.requestSubmit(submitter);
            submitter.remove();
        }
        else if (this.type === 'reset')
        {
            form.reset();
        }
    };

    private _renderInner()
    {
        const glyph = OnyksIcons.char(this.icon);

        return html`
            ${this.loading
                ? html`<span class="spinner" aria-hidden="true"></span>`
                : glyph ? html`<span class="onyks-icon icon" part="icon" aria-hidden="true">${glyph}</span>` : nothing}
            <span class="label" ?hidden=${!this._hasLabel}><slot @slotchange=${this._handleSlotChange}></slot></span>
        `;
    }

    render()
    {
        if (this.href)
        {
            return html`
                <a
                    class="btn"
                    part="button"
                    href=${this._inactive ? nothing : this.href}
                    target=${this.target || nothing}
                    rel=${this.target === '_blank' ? 'noopener noreferrer' : nothing}
                    role=${this._inactive ? 'link' : nothing}
                    aria-disabled=${this._inactive ? 'true' : nothing}
                    aria-busy=${this.loading ? 'true' : nothing}
                    aria-label=${this.label || nothing}
                    tabindex=${this.disabled ? '-1' : nothing}
                >${this._renderInner()}</a>
            `;
        }

        return html`
            <button
                class="btn"
                part="button"
                type="button"
                ?disabled=${this.disabled}
                aria-disabled=${this.loading ? 'true' : nothing}
                aria-busy=${this.loading ? 'true' : nothing}
                aria-label=${this.label || nothing}
            >${this._renderInner()}</button>
        `;
    }

    static styles = [css`
        :host
        {
            display: inline-flex;
            vertical-align: middle;
            width: fit-content;
            user-select: none;
        }

        :host { --_control-height: var(--onyks-control-height-m, 2.5rem); }
        :host([size="s"]) { --_control-height: var(--onyks-control-height-s, 1.875rem); }
        :host([size="l"]) { --_control-height: var(--onyks-control-height-l, 3.125rem); }
        :host([size="xl"]) { --_control-height: var(--onyks-control-height-xl, 3.75rem); }

        :host([block])
        {
            display: flex;
            width: 100%;
        }

        :host([animated])
        {
            padding-top: 4px;
        }

        .btn
        {
            position: relative;
            box-sizing: border-box;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 0.5em;
            width: 100%;
            min-height: var(--_control-height);
            margin: 0;
            padding: 0.5em 1em;
            border: 1px solid transparent;
            border-radius: var(--onyks-radius-md, 8px);
            font-family: var(--onyks-font, inherit);
            font-size: inherit;
            font-weight: 600;
            line-height: 1.2;
            text-align: center;
            text-decoration: none;
            white-space: nowrap;
            cursor: pointer;
            overflow: hidden;
            -webkit-tap-highlight-color: transparent;
            transition: transform 0.1s ease, box-shadow 0.1s ease, background-color 0.15s ease, border-color 0.15s ease;
        }

        .btn::after
        {
            content: '';
            position: absolute;
            inset: 0;
            background: currentColor;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.15s ease;
        }

        .btn:hover::after { opacity: 0.1; }
        .btn:active::after { opacity: 0.18; }

        .btn:focus-visible
        {
            outline: 2px solid var(--onyks-info, #0059ff);
            outline-offset: 2px;
        }

        .label
        {
            display: inline-flex;
            align-items: center;
        }

        .label[hidden]
        {
            display: none;
        }

        :host([icon-only]) .btn
        {
            padding: 0.5em;
            aspect-ratio: 1;
        }

        .icon
        {
            font-size: 1.1em;
        }

        :host([variant="outline"]) .btn
        {
            background-color: transparent;
            color: var(--onyks-bg-color, var(--onyks-accent));
            border-color: var(--onyks-bg-color, var(--onyks-accent));
        }

        :host([variant="ghost"]) .btn
        {
            background-color: transparent;
            color: var(--onyks-bg-color, var(--onyks-accent));
            border-color: transparent;
        }

        :host([animated]) .btn
        {
            overflow: visible;
            transform: translateY(-4px);
            box-shadow: 0 6px 0 var(--background-shadow);
        }

        :host([animated]) .btn::after
        {
            border-radius: inherit;
        }

        :host([animated]) .btn:hover
        {
            transform: translateY(-2px);
            box-shadow: 0 4px 0 var(--background-shadow);
        }

        :host([animated]) .btn:active
        {
            transform: translateY(2px);
            box-shadow: 0 0 0 var(--background-shadow);
        }

        :host([disabled]) .btn,
        :host([loading]) .btn
        {
            cursor: not-allowed;
        }

        :host([disabled]) .btn
        {
            opacity: 0.5;
        }

        :host([disabled]) .btn::after,
        :host([loading]) .btn::after
        {
            opacity: 0;
        }

        :host([disabled][animated]) .btn,
        :host([loading][animated]) .btn
        {
            transform: translateY(-4px);
            box-shadow: 0 6px 0 var(--background-shadow);
        }

        :host([loading]) .btn
        {
            cursor: progress;
        }

        .spinner
        {
            width: 1em;
            height: 1em;
            border: 2px solid currentColor;
            border-right-color: transparent;
            border-radius: 50%;
            animation: spin 0.7s linear infinite;
        }

        @keyframes spin
        {
            to { transform: rotate(360deg); }
        }

        @media (prefers-reduced-motion: reduce)
        {
            .btn, .btn::after { transition: none; }
            .spinner { animation-duration: 1.5s; }
        }
    `, OnyksIcons.style, OnyksStyles.size('.btn'), OnyksStyles.background(' .btn'), css`
        :host([variant="outline"]) .btn,
        :host([variant="ghost"]) .btn
        {
            background-color: transparent;
            color: var(--onyks-bg-color, var(--onyks-accent));
        }
    `];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-button': OnyksButton
    }
}
