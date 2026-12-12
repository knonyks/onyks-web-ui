import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import type { OnyksColor, OnyksTextSize } from '../utils/schemas';

export type OnyksTextWeight = 'light' | 'normal' | 'medium' | 'semibold' | 'bold';

@customElement('onyks-text')
export class OnyksText extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksTextSize = 'm';

    @property({ type: String, reflect: true })
    color: OnyksColor = 'none';

    @property({ type: String, reflect: true })
    weight: OnyksTextWeight = 'normal';

    @property({ type: Boolean, reflect: true })
    italic = false;

    @property({ type: Boolean, reflect: true })
    muted = false;

    @property({ type: Boolean, reflect: true })
    truncate = false;

    @property({ type: Number, reflect: true })
    lines = 0;

    render()
    {
        return this.lines > 0
            ? html`<span class="clamp" style="-webkit-line-clamp: ${this.lines}; line-clamp: ${this.lines};"><slot></slot></span>`
            : html`<slot></slot>`;
    }

    static styles = [css`
        :host
        {
            display: inline;
            font-family: var(--onyks-font);
        }

        :host([hidden])
        {
            display: none;
        }

        :host([weight="light"]) { font-weight: 300; }
        :host([weight="medium"]) { font-weight: 500; }
        :host([weight="semibold"]) { font-weight: 600; }
        :host([weight="bold"]) { font-weight: 700; }

        :host([italic])
        {
            font-style: italic;
        }

        :host([muted])
        {
            opacity: 0.7;
        }

        :host([truncate])
        {
            display: inline-block;
            max-width: 100%;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
            vertical-align: bottom;
        }

        :host([lines]:not([lines="0"]))
        {
            display: block;
        }

        .clamp
        {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }
    `, OnyksStyles.size(), OnyksStyles.color()];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-text': OnyksText;
    }
}
