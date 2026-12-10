import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

const CLOSE_ICON = 'F62A';
export type OnyksAlertType = 'info' | 'success' | 'warning' | 'error';
export type OnyksAlertVariant = 'soft' | 'solid' | 'outline';

const ICONS: Record<OnyksAlertType, string> = {
    info: 'F430',
    success: 'F26A',
    warning: 'F33A',
    error: 'F622'
};

@customElement('onyks-alert')
export class OnyksAlert extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    type: OnyksAlertType = 'info';

    @property({ type: String, reflect: true })
    variant: OnyksAlertVariant = 'soft';

    @property({ type: String, reflect: true })
    heading = '';

    @property({ type: String, reflect: true })
    icon = '';

    @property({ type: Boolean, reflect: true })
    closable = false;

    @property({ type: Boolean, reflect: true })
    open = true;

    @property({ type: String, attribute: 'close-label' })
    closeLabel = 'Close';

    @state() private _hasActions = false;
    @state() private _hasHeadingSlot = false;

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('type') && !(this.type in ICONS))
        {
            this.type = 'info';
        }
    }

    hide()
    {
        this.open = false;
    }

    show()
    {
        this.open = true;
    }

    private _handleClose()
    {
        const allowed = this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true, cancelable: true }));

        if (allowed)
        {
            this.open = false;
        }
    }

    private _hasContent(slot: HTMLSlotElement)
    {
        return slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');
    }

    render()
    {
        const role = this.hasAttribute('role') ? nothing : (this.type === 'error' || this.type === 'warning' ? 'alert' : 'status');
        const glyph = this.icon === 'none' ? '' : OnyksIcons.char(this.icon || ICONS[this.type] || ICONS.info);

        return html`
            <div class="base" part="base" role=${role}>
                ${glyph || this.icon !== 'none'
                    ? html`
                        <span class="icon" part="icon" aria-hidden="true">
                            <slot name="icon"><span class="onyks-icon">${glyph}</span></slot>
                        </span>
                    `
                    : nothing}

                <div class="body">
                    <div class="heading" part="heading" ?hidden=${!this.heading && !this._hasHeadingSlot}>
                        <slot name="heading" @slotchange=${(e: Event) => (this._hasHeadingSlot = this._hasContent(e.target as HTMLSlotElement))}>${this.heading}</slot>
                    </div>
                    <div class="message" part="message"><slot></slot></div>
                    <div class="actions" part="actions" ?hidden=${!this._hasActions}>
                        <slot name="actions" @slotchange=${(e: Event) => (this._hasActions = this._hasContent(e.target as HTMLSlotElement))}></slot>
                    </div>
                </div>

                ${this.closable
                    ? html`
                        <button class="close" part="close-button" type="button" aria-label=${this.closeLabel} @click=${this._handleClose}>
                            <span class="onyks-icon" aria-hidden="true">${OnyksIcons.char(CLOSE_ICON)}</span>
                        </button>
                    `
                    : nothing}
            </div>
        `;
    }

    static styles = [css`
        :host
        {
            --_color: var(--onyks-info);
            --_on-color: var(--onyks-on-info);
            --_tone: var(--onyks-alert-tone, color-mix(in oklab, var(--_color) 65%, var(--onyks-on-surface, currentColor)));
            display: block;
            font-family: var(--onyks-font);
            box-sizing: border-box;
        }

        :host([type="success"]) { --_color: var(--onyks-success); --_on-color: var(--onyks-on-success); }
        :host([type="warning"]) { --_color: var(--onyks-warning); --_on-color: var(--onyks-on-warning); }
        :host([type="error"]) { --_color: var(--onyks-error); --_on-color: var(--onyks-on-error); }

        :host(:not([open]))
        {
            display: none;
        }

        [hidden]
        {
            display: none !important;
        }

        .base
        {
            display: flex;
            align-items: flex-start;
            gap: 0.75em;
            padding: 0.85em 1em;
            border-radius: var(--onyks-radius-md, 8px);
            border: 1px solid transparent;
            line-height: 1.5;
            box-sizing: border-box;
        }

        :host([variant="soft"]) .base
        {
            background: color-mix(in srgb, var(--_color) 14%, var(--onyks-surface, transparent));
            border-color: color-mix(in srgb, var(--_tone) 45%, transparent);
            color: var(--onyks-on-surface);
        }

        :host([variant="soft"]) .icon
        {
            color: var(--_tone);
        }

        :host([variant="solid"]) .base
        {
            background: var(--_color);
            color: var(--_on-color);
        }

        :host([variant="outline"]) .base
        {
            background: transparent;
            border-color: var(--_color);
            color: var(--onyks-on-surface-1);
        }

        :host([variant="outline"]) .icon
        {
            color: var(--_tone);
        }

        .icon
        {
            flex: 0 0 auto;
            display: inline-flex;
            align-items: center;
            height: 1.5em;
            font-size: 1.15em;
        }

        .icon ::slotted(*)
        {
            font-size: inherit;
        }

        .body
        {
            flex: 1 1 auto;
            min-width: 0;
            display: flex;
            flex-direction: column;
            gap: 0.25em;
        }

        .heading
        {
            font-weight: 600;
        }

        .message
        {
            overflow-wrap: anywhere;
        }

        .message ::slotted(p)
        {
            margin: 0;
        }

        .actions
        {
            display: flex;
            flex-wrap: wrap;
            gap: 0.5em;
            margin-top: 0.5em;
        }

        .close
        {
            flex: 0 0 auto;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 1.75em;
            height: 1.75em;
            margin: -0.15em -0.4em -0.15em 0;
            padding: 0;
            border: none;
            border-radius: var(--onyks-radius-sm, 4px);
            background: transparent;
            color: inherit;
            opacity: 0.7;
            cursor: pointer;
            transition: opacity 0.15s ease, background-color 0.15s ease;
        }

        .close .onyks-icon
        {
            font-size: 1.25em;
        }

        .close:hover
        {
            opacity: 1;
            background: color-mix(in srgb, currentColor 12%, transparent);
        }

        .close:focus-visible
        {
            opacity: 1;
            outline: 2px solid currentColor;
            outline-offset: 1px;
        }
    `, OnyksIcons.style, OnyksStyles.size('.base')];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-alert': OnyksAlert
    }
}
