import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import type { OnyksSize } from '../utils/schemas';

@customElement('onyks-select')
export class OnyksSelect extends LitElement
{
    @property({ type: Boolean, reflect: true }) multiple = false;
    @property({ type: Boolean, reflect: true }) unselect = false;
    @property({ type: String, reflect: true }) select: 'true' | 'false' | boolean = 'true';
    @property({ type: String, reflect: true }) size: OnyksSize = 'm';
    @property({ type: Number }) scrollThreshold = 0;

    private contentElement: HTMLElement | null = null;
    private resizeObserver: ResizeObserver | null = null;
    private mutationObserver: MutationObserver | null = null;

    private _handleItemClick = (e: any) =>
    {
        if (String(this.select) === 'false') return;

        const target = e.composedPath()[0] as OnyksSelectOption;

        if (!target || target.tagName !== 'ONYKS-SELECT-OPTION') return;

        if (this.multiple)
        {
            target.selected = !target.selected;
        }
        else
        {
            if (this.unselect && target.selected) return;

            Array.from(this.querySelectorAll('onyks-select-option')).forEach((option) =>
            {
                if (option.selected && option !== target)
                {
                    option.selected = false;
                }
            });
            target.selected = !target.selected;
        }

        this.dispatchEvent(new CustomEvent('change', {
            detail: {
                value: target.value,
                selected: target.selected,
                option: target
            },
            bubbles: true,
            composed: true
        }));
    };

    private _handleScroll = (e: Event) =>
    {
        const target = e.target as HTMLElement;
        const distanceToBottom = target.scrollHeight - target.scrollTop - target.clientHeight;
        if (distanceToBottom <= this.scrollThreshold)
        {
            this.dispatchEvent(new CustomEvent('scroll-end', { bubbles: true, composed: true }));
        }
    };

    private _checkScroll = () =>
    {
        if (this.contentElement)
        {
            const hasScroll = this.contentElement.scrollHeight > this.contentElement.clientHeight;
            if (hasScroll)
            {
                this.shadowRoot?.querySelector('.content')?.classList.add('has-scroll');
            }
            else
            {
                this.shadowRoot?.querySelector('.content')?.classList.remove('has-scroll');
            }
        }
    };

    connectedCallback()
    {
        super.connectedCallback();
        this.resizeObserver = new ResizeObserver(this._checkScroll);
        this.mutationObserver = new MutationObserver(this._checkScroll);
    }

    disconnectedCallback()
    {
        super.disconnectedCallback();
        if (this.resizeObserver)
        {
            this.resizeObserver.disconnect();
        }
        if (this.mutationObserver)
        {
            this.mutationObserver.disconnect();
        }
    }

    firstUpdated()
    {
        this.contentElement = this.shadowRoot?.querySelector('.content') as HTMLElement;
        if (this.contentElement && this.resizeObserver)
        {
            this.resizeObserver.observe(this.contentElement);
        }

        this.mutationObserver?.observe(this, {
            childList: true,
            subtree: true
        });

        this._checkScroll();
    }

    getSelectedItems()
    {
        const filtered = Array.from(this.querySelectorAll('onyks-select-option')).filter((item) => item.selected == true);
        return filtered.map((e) => e.value);
    }

    render()
    {
        return html`
            <div class="content onyks-size" @click=${this._handleItemClick} @scroll=${this._handleScroll}>
                <slot></slot>
            </div>
        `;
    }

    static styles = [css`
        :host
        {
            background-color: var(--onyks-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            width: 400px;
            height: 400px;
            padding: var(--onyks-spacing-md);
            border-radius: var(--onyks-radius-xl);
            box-sizing: border-box;
            display: block;
        }

        .content
        {
            display: flex;
            flex-direction: column;
            height: 100%;
            width: 100%;
            overflow-y: auto;
            box-sizing: border-box;
            overscroll-behavior: contain;
            gap: var(--onyks-spacing-sm);
        }

        ::slotted(*)
        {
            margin-right: 0;
        }

        .content.has-scroll ::slotted(*)
        {
            margin-right: 20px;
        }


        :host([select="false"]) ::slotted(*)
        {
            pointer-events: none;
            cursor: default;
        }
    `, OnyksStyles.size(), OnyksStyles.scroll('.content')];
}

@customElement('onyks-select-option')
export class OnyksSelectOption extends LitElement
{
    @property({ type: Boolean, reflect: true }) selected = false;
    @property({ type: String, reflect: true }) value = '';

    render()
    {
        return html`<slot></slot>`;
    }

    static styles = css`
        :host
        {
            padding: var(--onyks-spacing-md);
            border-radius: var(--onyks-radius-md);
            cursor: pointer;
            box-sizing: border-box;
            border: 1px solid transparent;
        }

        :host > * 
        {
            pointer-events: none;
        }

        :host(:hover)
        {
            border: 1px solid var(--onyks-surface-1-border);
        }

        :host([selected])
        {
            background-color: var(--onyks-surface-1-selected);
        }
    `;
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-select': OnyksSelect,
        'onyks-select-option': OnyksSelectOption
    }
}
