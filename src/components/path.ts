import { LitElement, css, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import type { OnyksSize } from '../utils/types';

@customElement('onyks-path-chain')
export class OnyksPathChain extends LitElement
{
    render()
    {
        return html`<div class="content"><slot></slot></div>`;
    }

    static styles = css`
        :host
        {
            display: flex;
            flex-shrink: 0;
            font-family: var(--onyks-font);
        }

        .content
        {
            background-color: var(--onyks-accent);
            color: var(--onyks-on-accent);
            display: block;
            padding: var(--onyks-spacing-sm);
            border-radius: var(--onyks-radius-sm);
            cursor: pointer;
            height: fit-content;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            max-width: 300px;
            transition: opacity 0.2s;
        }

        .content:hover
        {
            opacity: 0.6;
        }
    `;
}

@customElement('onyks-path')
export class OnyksPath extends LitElement
{
    @property({ type: String, reflect: true }) size: OnyksSize = 'm';
    @property({ type: Boolean, reflect: true }) disabled = false;
    @property({ type: Array }) content: string[] = [];

    protected updated(_changedProperties: PropertyValues)
    {
        super.updated(_changedProperties);
        if (_changedProperties.has('content'))
        {
            setTimeout(() =>
            {
                this.scrollLeft = this.scrollWidth;
            }, 0);
        }
    }

    private _handleItemClick(index: number)
    {
        if (!this.disabled)
        {
            this.content = this.content.slice(0, index + 1);
            this.dispatchEvent(new CustomEvent('path-change',
                {
                    detail: { path: [...this.content] },
                    bubbles: true,
                    composed: true
                }));
        }
    }

    render()
    {
        return html`
            ${this.content.map((folder, i) => html`
                <onyks-path-chain class="item" @click=${() => this._handleItemClick(i)}>
                    ${folder}
                </onyks-path-chain>
            `)}
        `;
    }

    static styles = [css`
        :host
        {
            background-color: var(--onyks-surface-1);
            width: 100%;
            display: flex;
            flex-direction: row;
            border-radius: var(--onyks-radius-md);
            padding: var(--onyks-spacing-sm);
            gap: var(--onyks-spacing-sm);
            border: 1px solid var(--onyks-surface-1-border);
        }

        :host::before
        {
            content: '';
            flex: 0 0 0;
            width: 0;
            height: calc(1lh + 2 * var(--onyks-spacing-sm));
            box-sizing: border-box;
            margin-right: calc(-1 * var(--onyks-spacing-sm));
        }

        onyks-path-chain:not(:last-child)::after 
        {
            font-family: 'bootstrap-icons' !important;
            content: '\\f231';
            color: white;
            align-items: center;
            display: flex;
            margin-left: var(--onyks-spacing-sm);
        }
    `, OnyksStyles.size('onyks-path-chain', 'size'), OnyksStyles.scroll(':host')];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-path': OnyksPath,
        'onyks-path-chain': OnyksPathChain
    }
}
