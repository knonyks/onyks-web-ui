import { LitElement, css, html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import { OnyksIcons } from '../utils/icons';
import type { OnyksBackground, OnyksSize } from '../utils/schemas';

export type OnyksTagVariant = 'solid' | 'soft' | 'outline';

@customElement('onyks-tag')
export class OnyksTag extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    background: OnyksBackground = 'accent';

    @property({ type: String, reflect: true })
    variant: OnyksTagVariant = 'solid';

    @property({ type: String, reflect: true })
    icon = '';

    @property({ type: Boolean, reflect: true })
    pill = false;

    @property({ type: Boolean, reflect: true })
    closable = false;

    @property({ type: String, reflect: true, attribute: 'close-label' })
    closeLabel = 'Remove';

    private _handleClose(e: Event)
    {
        e.stopPropagation();
        this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    }

    render()
    {
        const glyph = OnyksIcons.char(this.icon);

        return html`
            ${glyph ? html`<span part="icon" class="icon onyks-icon" aria-hidden="true">${glyph}</span>` : nothing}
            <span part="label" class="label"><slot></slot></span>
            ${this.closable
                ? html`
                    <button part="close" class="close" type="button" aria-label=${this.closeLabel} @click=${this._handleClose}>
                        <span class="onyks-icon" aria-hidden="true">${OnyksIcons.char('F62A')}</span>
                    </button>
                `
                : nothing}
        `;
    }

    static styles = [OnyksIcons.style, OnyksStyles.background(), css`
        :host
        {
            display: inline-flex;
            align-items: center;
            gap: 0.35em;
            box-sizing: border-box;
            max-width: 100%;
            padding: 0.25em 0.6em;
            border: 1px solid transparent;
            border-radius: var(--onyks-radius-sm);
            font-family: var(--onyks-font);
            font-size: var(--onyks-size-sm);
            font-weight: 500;
            line-height: 1.25;
            vertical-align: middle;
            white-space: nowrap;
        }

        :host([size="s"])
        {
            font-size: calc(var(--onyks-size-sm) * 0.875);
            padding: 0.15em 0.5em;
        }

        :host([size="l"])
        {
            font-size: var(--onyks-size-md);
        }

        :host([size="xl"])
        {
            font-size: var(--onyks-size-lg);
        }

        :host([pill])
        {
            border-radius: 999px;
        }

        :host([hidden])
        {
            display: none;
        }

        :host([variant="soft"])
        {
            background-color: color-mix(in srgb, var(--onyks-bg-color) 18%, transparent);
            color: color-mix(in srgb, var(--onyks-bg-color) 75%, var(--onyks-on-surface));
        }

        :host([variant="outline"])
        {
            background-color: transparent;
            border-color: var(--onyks-bg-color);
            color: color-mix(in srgb, var(--onyks-bg-color) 75%, var(--onyks-on-surface));
        }

        .icon
        {
            flex-shrink: 0;
        }

        .label
        {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .close
        {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            margin: 0 -0.3em 0 0;
            padding: 0.15em;
            border: none;
            border-radius: var(--onyks-radius-sm);
            background: transparent;
            color: inherit;
            font-size: 0.9em;
            line-height: 1;
            opacity: 0.75;
            cursor: pointer;
        }

        .close:hover
        {
            opacity: 1;
            background: color-mix(in srgb, currentColor 18%, transparent);
        }

        .close:focus-visible
        {
            opacity: 1;
            outline: 2px solid currentColor;
            outline-offset: 1px;
        }
    `];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-tag': OnyksTag;
    }
}
