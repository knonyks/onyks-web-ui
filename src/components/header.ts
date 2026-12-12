import { LitElement, css, html, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import type { OnyksColor, OnyksTextSize } from '../utils/schemas';

export type OnyksHeaderLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type OnyksHeaderAlign = 'start' | 'center' | 'end';

const LEVELS: Record<OnyksTextSize, OnyksHeaderLevel> = {
    '4xl': 1,
    '3xl': 1,
    '2xl': 2,
    'xl': 3,
    'l': 4,
    'm': 5,
    's': 6
};

@customElement('onyks-header')
export class OnyksHeader extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksTextSize = 'm';

    @property({ type: String, reflect: true })
    color: OnyksColor = 'none';

    @property({ type: String, reflect: true })
    align: OnyksHeaderAlign = 'start';

    @property({ type: Boolean, reflect: true })
    underline = false;

    connectedCallback()
    {
        super.connectedCallback();

        if (!this.hasAttribute('role'))
        {
            this.setAttribute('role', 'heading');
        }
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('size'))
        {
            this.setAttribute('aria-level', String(LEVELS[this.size] ?? 5));
        }
    }

    render()
    {
        return html`<slot></slot>`;
    }

    static styles = [css`
        :host
        {
            position: relative;
            display: block;
            margin: 0;
            font-family: var(--onyks-font);
            font-weight: 700;
            line-height: 1.25;
            letter-spacing: -0.01em;
            overflow-wrap: anywhere;
            text-wrap: balance;
        }

        :host([align="center"])
        {
            text-align: center;
        }

        :host([align="end"])
        {
            text-align: end;
        }

        :host([underline])
        {
            padding-bottom: calc(var(--onyks-spacing-md, 8px) + max(2px, 0.1em));
        }

        :host([underline])::after
        {
            content: '';
            position: absolute;
            bottom: 0;
            inset-inline-start: 0;
            width: var(--onyks-header-underline-width, 2.5em);
            height: max(2px, 0.1em);
            border-radius: 999px;
            background-color: currentColor;
        }

        :host([underline][align="center"])::after
        {
            inset-inline-start: auto;
            left: 50%;
            translate: -50% 0;
        }

        :host([underline][align="end"])::after
        {
            inset-inline-start: auto;
            inset-inline-end: 0;
        }
    `, OnyksStyles.size(), OnyksStyles.color()];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-header': OnyksHeader
    }
}
