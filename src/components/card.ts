import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import type { OnyksSize, OnyksTextSize } from '../utils/schemas';
import './header';

export type OnyksCardVariant = 'default' | 'outline' | 'filled';
export type OnyksCardOrientation = 'vertical' | 'horizontal';
export type OnyksCardSpacing = 'none' | 's' | 'm' | 'l' | 'xl';

@customElement('onyks-card')
export class OnyksCard extends LitElement
{
    @property({ type: String })
    heading = '';

    @property({ type: String })
    subheading = '';

    @property({ type: String, attribute: 'heading-size', reflect: true })
    headingSize: OnyksTextSize = 'm';

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    variant: OnyksCardVariant = 'default';

    @property({ type: String, reflect: true })
    orientation: OnyksCardOrientation = 'vertical';

    @property({ type: String, reflect: true })
    padding: OnyksCardSpacing = 'm';

    @property({ type: String, reflect: true })
    gap: OnyksCardSpacing = 'm';

    @property({ type: Number, reflect: true })
    elevation = 0;

    @property({ type: Boolean, reflect: true })
    animated = false;

    @property({ type: String })
    href = '';

    @property({ type: String })
    target = '';

    @state()
    private _has = { media: false, header: false, footer: false };

    protected willUpdate(changed: PropertyValues<this>)
    {
        super.willUpdate(changed);

        if (this.hasAttribute('title'))
        {
            this.heading ||= this.getAttribute('title')!;
            this.removeAttribute('title');
        }
    }

    protected firstUpdated()
    {
        this.shadowRoot!.querySelectorAll('slot[name]').forEach((s) => this._updateSlot(s as HTMLSlotElement));
    }

    private _updateSlot(slot: HTMLSlotElement)
    {
        const filled = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || !!n.textContent?.trim());
        this._has = { ...this._has, [slot.name]: filled };
    }

    render()
    {
        const onSlot = (e: Event) => this._updateSlot(e.target as HTMLSlotElement);
        const showHeader = this._has.header || !!this.heading || !!this.subheading;

        const content = html`
            <div class="media" part="media" ?hidden=${!this._has.media}>
                <slot name="media" @slotchange=${onSlot}></slot>
            </div>
            <div class="main" part="main">
                <div class="header" part="header" ?hidden=${!showHeader}>
                    <slot name="header" @slotchange=${onSlot}>
                        ${this.heading ? html`<onyks-header class="heading" underline color="accent" size=${this.headingSize}>${this.heading}</onyks-header>` : nothing}
                        ${this.subheading ? html`<p class="subheading">${this.subheading}</p>` : nothing}
                    </slot>
                </div>
                <div class="content" part="content"><slot></slot></div>
                <div class="footer" part="footer" ?hidden=${!this._has.footer}>
                    <slot name="footer" @slotchange=${onSlot}></slot>
                </div>
            </div>
        `;

        return this.href
            ? html`<a class="base link" part="base" href=${this.href} target=${this.target || nothing} rel=${this.target === '_blank' ? 'noopener noreferrer' : nothing}>${content}</a>`
            : html`<div class="base" part="base">${content}</div>`;
    }

    static styles = [css`
        :host
        {
            --_padding: var(--onyks-spacing-md, 16px);
            --_gap: var(--onyks-spacing-md, 16px);

            display: block;
            min-width: 0;
            box-sizing: border-box;
            font-family: var(--onyks-font);
        }

        :host([padding="none"]) { --_padding: 0; }
        :host([padding="s"]) { --_padding: var(--onyks-spacing-sm, 8px); }
        :host([padding="l"]) { --_padding: var(--onyks-spacing-lg, 24px); }
        :host([padding="xl"]) { --_padding: var(--onyks-spacing-xl, 32px); }

        :host([gap="none"]) { --_gap: 0; }
        :host([gap="s"]) { --_gap: var(--onyks-spacing-sm, 8px); }
        :host([gap="l"]) { --_gap: var(--onyks-spacing-lg, 24px); }
        :host([gap="xl"]) { --_gap: var(--onyks-spacing-xl, 32px); }

        [hidden]
        {
            display: none !important;
        }

        .base
        {
            display: flex;
            flex-direction: column;
            height: 100%;
            box-sizing: border-box;
            overflow: hidden;
            background-color: var(--onyks-surface-1);
            color: var(--onyks-on-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-md, 8px);
            overflow-wrap: anywhere;
            transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }

        :host([orientation="horizontal"]) .base
        {
            flex-direction: row;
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

        :host([elevation="1"]) .base { box-shadow: 0 1px 3px rgb(0 0 0 / 0.2), 0 1px 2px rgb(0 0 0 / 0.12); }
        :host([elevation="2"]) .base { box-shadow: 0 4px 12px rgb(0 0 0 / 0.22), 0 2px 4px rgb(0 0 0 / 0.12); }
        :host([elevation="3"]) .base { box-shadow: 0 12px 32px rgb(0 0 0 / 0.28), 0 4px 8px rgb(0 0 0 / 0.14); }

        :host([animated]) .base:hover
        {
            transform: translateY(-4px);
            border-color: var(--onyks-accent);
            box-shadow: 0 12px 28px rgb(0 0 0 / 0.25);
        }

        .link
        {
            text-decoration: none;
            cursor: pointer;
        }

        .link:hover
        {
            border-color: var(--onyks-accent);
        }

        .link:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: 2px;
        }

        .media
        {
            flex: 0 0 auto;
            line-height: 0;
        }

        :host([orientation="horizontal"]) .media
        {
            width: var(--onyks-card-media-width, 40%);
        }

        .media ::slotted(img), .media ::slotted(video), .media ::slotted(picture)
        {
            display: block;
            width: 100%;
            height: 100%;
            max-height: var(--onyks-card-media-height, 220px);
            object-fit: cover;
        }

        :host([orientation="horizontal"]) .media ::slotted(img),
        :host([orientation="horizontal"]) .media ::slotted(video)
        {
            max-height: none;
        }

        .main
        {
            display: flex;
            flex: 1 1 auto;
            flex-direction: column;
            gap: var(--_gap);
            min-width: 0;
            padding: var(--_padding);
        }

        .header
        {
            display: flex;
            flex-direction: column;
            gap: 0.25em;
        }

        .subheading
        {
            margin: 0;
            opacity: 0.7;
            font-size: 0.9em;
        }

        .content
        {
            flex: 1 1 auto;
        }

        .content ::slotted(img)
        {
            max-width: 100%;
            height: auto;
            border-radius: var(--onyks-radius-sm, 4px);
        }

        .footer
        {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: var(--onyks-spacing-sm, 8px);
        }

        @media (prefers-reduced-motion: reduce)
        {
            .base
            {
                transition: none;
            }

            :host([animated]) .base:hover
            {
                transform: none;
            }
        }
    `, OnyksStyles.size('.main')];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-card': OnyksCard
    }
}
