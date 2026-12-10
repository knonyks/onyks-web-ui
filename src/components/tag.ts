import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import { onyksIconChar, onyksIconStyle } from '../utils/icons';
import type { OnyksSize } from '../utils/types';

@customElement('onyks-tag')
export class OnyksTag extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: Boolean, reflect: true })
    closable = false;

    @property({ type: String, reflect: true })
    icon = 'F5B2';

    @property({ type: String, reflect: true })
    background = 'green';

    private handleClose = () =>
    {
        this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
    };

    render()
    {
        const glyph = onyksIconChar(this.icon);
        return html`
            ${glyph ? html`<span class="tag-icon onyks-icon" part="icon" aria-hidden="true">${glyph}</span>` : ''}
            <span class="text"><slot></slot></span>
            ${this.closable ? html`<span class="close-icon" @click=${this.handleClose}></span>` : ''}
        `;
    }

    static styles = [css`
        .text
        {
            width: 100%;
            white-space:nowrap; 
            overflow:hidden; 
            white-space:nowrap;
            text-overflow: ellipsis;
        }

        .tag-icon
        {
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .close-icon::before
        {
            display: inline-block;
            font-family: 'bootstrap-icons';
            content: '\\F62A';
        }

        :host
        {
            display: inline-flex;
            align-items: center;
            background-color: var(--onyks-accent);
            color: var(--onyks-on-accent);
            border-radius: var(--onyks-radius-md);
            padding: var(--onyks-spacing-sm);
            display: flex;
            gap: var(--onyks-spacing-sm);
            max-width: 300px;
        }
    `, onyksIconStyle, OnyksStyles.size(''), OnyksStyles.background()];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-tag': OnyksTag
    }
}
