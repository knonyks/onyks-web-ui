import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

export type OnyksPathVariant = 'default' | 'pills';

export interface OnyksPathChangeDetail
{
    path: string[];
    index: number;
}

const HOME_ICON = 'F425';

@customElement('onyks-path')
export class OnyksPath extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: Array })
    content: string[] = [];

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: String, reflect: true })
    variant: OnyksPathVariant = 'default';

    @property({ type: Boolean, reflect: true })
    home = false;

    @property({ type: Number, reflect: true, attribute: 'max-items' })
    maxItems = 0;

    @property({ type: String })
    label = 'Breadcrumb';

    @state() private _expanded = false;

    @query('.base') private _base!: HTMLElement;

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('content'))
        {
            this._expanded = false;
        }
    }

    protected updated(changed: PropertyValues<this>)
    {
        if (changed.has('content'))
        {
            this._base.scrollLeft = this._base.scrollWidth;
        }
    }

    private _select(index: number)
    {
        if (this.disabled || index >= this.content.length - 1)
        {
            return;
        }

        const path = this.content.slice(0, index + 1);
        const allowed = this.dispatchEvent(new CustomEvent<OnyksPathChangeDetail>('change', {
            detail: { path: [...path], index },
            bubbles: true,
            composed: true,
            cancelable: true
        }));

        if (allowed)
        {
            this.content = path;
        }
    }

    private get _visible(): number[]
    {
        const count = this.content.length;
        const max = Math.floor(Number(this.maxItems) || 0);

        if (this._expanded || max < 2 || count <= max)
        {
            return Array.from({ length: count }, (_, i) => i);
        }

        const tail = Array.from({ length: max - 1 }, (_, i) => count - (max - 1) + i);
        return [0, -1, ...tail];
    }

    private _renderItem(index: number)
    {
        const last = index === this.content.length - 1;
        const text = this.content[index];
        const showHome = this.home && index === 0;
        const inner = showHome
            ? html`<span class="onyks-icon home" aria-hidden="true">${OnyksIcons.char(HOME_ICON)}</span>`
            : text;

        if (last)
        {
            return html`
                <span class="item current" part="item current" aria-current="page" title=${text} aria-label=${showHome ? text : nothing}>${inner}</span>
            `;
        }

        return html`
            <button
                class="item"
                part="item"
                type="button"
                title=${text}
                aria-label=${showHome ? text : nothing}
                ?disabled=${this.disabled}
                @click=${() => this._select(index)}
            >${inner}</button>
        `;
    }

    render()
    {
        const visible = this._visible;
        const hidden = this.content.length - (visible.length - (visible.includes(-1) ? 1 : 0));

        return html`
            <nav class="base onyks-scroll" part="base" aria-label=${this.label}>
                <ol>
                    ${visible.map((index, i) => html`
                        <li>
                            ${i > 0
                                ? html`<svg class="separator" part="separator" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6 3.5L10.5 8 6 12.5" /></svg>`
                                : nothing}
                            ${index === -1
                                ? html`
                                    <button class="item more" part="item" type="button" aria-label=${`Show ${hidden} more`} title=${`Show ${hidden} more`} @click=${() => (this._expanded = true)}>…</button>
                                `
                                : this._renderItem(index)}
                        </li>
                    `)}
                </ol>
            </nav>
        `;
    }

    static styles = [css`
        :host
        {
            display: block;
            min-width: 0;
            font-family: var(--onyks-font);
            color: var(--onyks-on-surface-1);
        }

        .base
        {
            box-sizing: border-box;
            display: flex;
            align-items: center;
            width: 100%;
            min-height: 2.75em;
            padding: 0.25em 0.5em;
            background-color: var(--onyks-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-md, 8px);
            overflow-x: auto;
            overflow-y: hidden;
            scrollbar-width: thin;
        }

        ol
        {
            display: flex;
            align-items: center;
            gap: 0.125em;
            margin: 0;
            padding: 0;
            list-style: none;
        }

        li
        {
            display: flex;
            align-items: center;
            gap: 0.125em;
            flex: 0 0 auto;
        }

        .separator
        {
            width: 1em;
            height: 1em;
            flex: 0 0 auto;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.5;
            stroke-linecap: round;
            stroke-linejoin: round;
            opacity: 0.5;
        }

        .item
        {
            all: unset;
            box-sizing: border-box;
            display: inline-flex;
            align-items: center;
            max-width: 16em;
            padding: 0.3em 0.5em;
            border-radius: var(--onyks-radius-sm, 4px);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            line-height: 1.3;
            color: inherit;
            opacity: 0.75;
            cursor: pointer;
            transition: background-color 0.15s ease, opacity 0.15s ease;
        }

        .item.home, .home
        {
            font-size: 1.05em;
        }

        button.item:hover
        {
            opacity: 1;
            background-color: var(--onyks-surface-1-hover);
        }

        button.item:focus-visible
        {
            opacity: 1;
            outline: 2px solid var(--onyks-info, #0059ff);
            outline-offset: 1px;
        }

        button.item:disabled
        {
            cursor: default;
            background: none;
        }

        .current
        {
            opacity: 1;
            font-weight: 600;
            cursor: default;
        }

        /* pills: only the current location is highlighted */
        :host([variant="pills"]) .current
        {
            background-color: var(--onyks-accent);
            color: var(--onyks-on-accent);
        }
    `, OnyksIcons.style, OnyksStyles.size('.base'), OnyksStyles.scroll('.onyks-scroll')];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-path': OnyksPath
    }
}
