import { LitElement, css, html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import type { OnyksSize } from '../utils/schemas';

@customElement('onyks-text-help')
export class Onyks_Text_Help extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    color = 'purple';

    render()
    {
        const classes = {
            [`size-${this.size}`]: true,
            [`color-${this.color}`]: true
        };
        return html`<div class=${classMap(classes)}><slot></slot></div>`;
    }

    static styles = css`
        :host {
            display: block;
            height: fit-content;
        }

        .color-red { color: var(--onyks-red, red); }
        .color-green { color: var(--onyks-green, green); }
        .color-blue { color: var(--onyks-blue, blue); }
        .color-yellow { color: var(--onyks-yellow, yellow); }
        .color-orange { color: var(--onyks-orange, orange); }
        .color-purple { color: var(--onyks-purple, purple); }

        /* Zmiana z p na div */
        div {
            padding: 0; 
            margin: 0;
        }

        /* Trick na pusty element - podpięty pod diva! */
        div::before {
            content: '\\200B'; 
        }

        /* Rozmiary */
        .size-s { font-size: var(--onyks-size-sm, 0.75rem); }
        .size-m { font-size: var(--onyks-size-md, 0.875rem); }
        .size-l { font-size: var(--onyks-size-lg, 1rem); }
        .size-xl { font-size: var(--onyks-size-xl, 1.25rem); }
    `;
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-text-help': Onyks_Text_Help
    }
}
