import { LitElement, css, html } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { OnyksStyles } from '../utils/styles';
import type { OnyksSize } from '../utils/schemas';

export type OnyksPanelSpacing = 'none' | 's' | 'm' | 'l' | 'xl';
export type OnyksPanelSide = 'none' | 'left' | 'right' | 'top' | 'bottom';
export type OnyksPanelVariant = 'default' | 'outline' | 'filled' | 'ghost';

@customElement('onyks-panel')
export class OnyksPanel extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    padding: OnyksPanelSpacing = 'm';

    @property({ type: String, reflect: true })
    radius: OnyksPanelSpacing = 'm';

    @property({ type: String, reflect: true })
    side: OnyksPanelSide = 'none';

    @property({ type: String, reflect: true })
    variant: OnyksPanelVariant = 'default';

    @property({ type: Number, reflect: true })
    elevation = 0;

    @property({ type: Boolean, reflect: true })
    scrollable = false;

    @state() private _hasHeader = false;
    @state() private _hasFooter = false;

    private _handleSlotChange(e: Event)
    {
        const slot = e.target as HTMLSlotElement;
        const filled = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');

        if (slot.name === 'header') this._hasHeader = filled;
        if (slot.name === 'footer') this._hasFooter = filled;
    }

    render()
    {
        return html`
            <div class="base" part="base">
                <div class=${classMap({ header: true, hidden: !this._hasHeader })} part="header">
                    <slot name="header" @slotchange=${this._handleSlotChange}></slot>
                </div>
                <div class="content onyks-scroll" part="content">
                    <slot></slot>
                </div>
                <div class=${classMap({ footer: true, hidden: !this._hasFooter })} part="footer">
                    <slot name="footer" @slotchange=${this._handleSlotChange}></slot>
                </div>
            </div>
        `;
    }

    static styles = [css`
        :host
        {
            --_padding: var(--onyks-spacing-md, 16px);
            --_radius: var(--onyks-radius-md, 8px);

            display: block;
            box-sizing: border-box;
            font-family: var(--onyks-font);
            color: var(--onyks-on-surface-1);
        }

        :host([padding="none"]) { --_padding: 0px; }
        :host([padding="s"]) { --_padding: var(--onyks-spacing-sm, 8px); }
        :host([padding="m"]) { --_padding: var(--onyks-spacing-md, 16px); }
        :host([padding="l"]) { --_padding: var(--onyks-spacing-lg, 24px); }
        :host([padding="xl"]) { --_padding: var(--onyks-spacing-xl, 32px); }

        :host([radius="none"]) { --_radius: 0px; }
        :host([radius="s"]) { --_radius: var(--onyks-radius-sm, 4px); }
        :host([radius="m"]) { --_radius: var(--onyks-radius-md, 8px); }
        :host([radius="l"]) { --_radius: var(--onyks-radius-lg, 12px); }
        :host([radius="xl"]) { --_radius: var(--onyks-radius-xl, 16px); }

        .base
        {
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            height: 100%;
            max-height: inherit;
            background-color: var(--onyks-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--_radius);
            overflow: hidden;
        }

        :host([variant="outline"]) .base
        {
            background-color: transparent;
        }

        :host([variant="filled"]) .base
        {
            background-color: var(--onyks-surface-2);
            border-color: transparent;
        }

        :host([variant="ghost"]) .base
        {
            background-color: transparent;
            border-color: transparent;
        }

        :host([side="left"]) .base { border-top-right-radius: 0; border-bottom-right-radius: 0; }
        :host([side="right"]) .base { border-top-left-radius: 0; border-bottom-left-radius: 0; }
        :host([side="top"]) .base { border-bottom-left-radius: 0; border-bottom-right-radius: 0; }
        :host([side="bottom"]) .base { border-top-left-radius: 0; border-top-right-radius: 0; }

        :host([elevation="1"]) .base { box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2), 0 1px 2px rgba(0, 0, 0, 0.12); }
        :host([elevation="2"]) .base { box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22), 0 2px 4px rgba(0, 0, 0, 0.12); }
        :host([elevation="3"]) .base { box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28), 0 4px 8px rgba(0, 0, 0, 0.14); }

        .header, .content, .footer
        {
            padding: var(--_padding);
        }

        .header
        {
            border-bottom: 1px solid var(--onyks-surface-1-border);
            font-weight: 600;
        }

        .footer
        {
            border-top: 1px solid var(--onyks-surface-1-border);
            display: flex;
            flex-wrap: wrap;
            justify-content: flex-end;
            align-items: center;
            gap: var(--onyks-spacing-sm, 8px);
        }

        :host([variant="ghost"]) .header,
        :host([variant="ghost"]) .footer
        {
            padding-left: 0;
            padding-right: 0;
        }

        .content
        {
            flex: 1 1 auto;
            min-height: 0;
        }

        :host([scrollable]) .content
        {
            overflow: auto;
            overscroll-behavior: contain;
        }

        .hidden
        {
            display: none;
        }
    `, OnyksStyles.size('.base'), OnyksStyles.scroll('.onyks-scroll')];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-panel': OnyksPanel
    }
}
