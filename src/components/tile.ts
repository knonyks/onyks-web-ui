import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

@customElement('onyks-tile')
export class OnyksTile extends LitElement
{
    @property({ type: String, reflect: true })
    icon = '';

    @property({ type: Boolean, reflect: true })
    selected = false;

    @property({ type: Boolean, reflect: true })
    selectable = false;

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    gap: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    padding: OnyksSize = 'm';

    @state()
    private _hasDescription = false;

    constructor()
    {
        super();
        this.addEventListener('click', this._handleClick, { capture: true });
        this.addEventListener('keydown', this._handleKeydown);
        this.addEventListener('keyup', this._handleKeyup);
    }

    connectedCallback()
    {
        super.connectedCallback();
        this.setAttribute('role', 'button');
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('disabled'))
        {
            this.tabIndex = this.disabled ? -1 : 0;

            if (this.disabled)
            {
                this.setAttribute('aria-disabled', 'true');
            }
            else
            {
                this.removeAttribute('aria-disabled');
            }
        }

        if (changed.has('selected') || changed.has('selectable'))
        {
            if (this.selectable)
            {
                this.setAttribute('aria-pressed', String(this.selected));
            }
            else
            {
                this.removeAttribute('aria-pressed');
            }
        }
    }

    private _handleClick = (e: MouseEvent) =>
    {
        if (this.disabled)
        {
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
        }

        if (this.selectable)
        {
            this.selected = !this.selected;
            this.dispatchEvent(new CustomEvent('change', { detail: { selected: this.selected }, bubbles: true, composed: true }));
        }
    };

    private _handleKeydown = (e: KeyboardEvent) =>
    {
        if (e.target !== this || this.disabled)
        {
            return;
        }

        if (e.key === 'Enter')
        {
            e.preventDefault();
            this.click();
        }
        else if (e.key === ' ')
        {
            e.preventDefault();
        }
    };

    private _handleKeyup = (e: KeyboardEvent) =>
    {
        if (e.target === this && !this.disabled && e.key === ' ')
        {
            this.click();
        }
    };

    render()
    {
        const glyph = OnyksIcons.char(this.icon);

        return html`
            ${glyph ? html`<span part="icon" class="icon onyks-icon" aria-hidden="true">${glyph}</span>` : nothing}
            <span part="content" class="content">
                <span class="title"><slot></slot></span>
                <span part="description" class="description" ?hidden=${!this._hasDescription}>
                    <slot name="description" @slotchange=${this._onDescriptionChange}></slot>
                </span>
            </span>
            <slot name="end"></slot>
        `;
    }

    private _onDescriptionChange(e: Event)
    {
        this._hasDescription = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
    }

    static styles = [css`
        :host
        {
            display: inline-flex;
            align-items: center;
            box-sizing: border-box;
            max-width: 100%;
            background-color: var(--onyks-surface-1);
            color: var(--onyks-on-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-md);
            font-family: var(--onyks-font);
            text-align: start;
            cursor: pointer;
            user-select: none;
            transition: background-color 0.15s ease, border-color 0.15s ease;
        }

        :host([hidden])
        {
            display: none;
        }

        :host(:hover)
        {
            background-color: var(--onyks-surface-1-hover);
        }

        :host(:focus-visible)
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: 2px;
        }

        :host([selected])
        {
            background-color: var(--onyks-surface-1-selected);
            border-color: var(--onyks-accent);
        }

        :host([disabled])
        {
            opacity: 0.5;
            cursor: not-allowed;
        }

        :host([disabled]:hover)
        {
            background-color: var(--onyks-surface-1);
        }

        .icon
        {
            flex-shrink: 0;
            font-size: 1.25em;
        }

        .content
        {
            display: flex;
            flex-direction: column;
            flex: 1;
            min-width: 0;
        }

        .description
        {
            font-size: 0.8em;
            opacity: 0.7;
        }

        .description[hidden]
        {
            display: none;
        }
    `, OnyksIcons.style, OnyksStyles.size(), OnyksStyles.padding(), OnyksStyles.gap()];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-tile': OnyksTile;
    }
}
