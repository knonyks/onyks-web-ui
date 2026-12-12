import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { OnyksStyles } from '../utils/styles';
import type { OnyksBackground, OnyksSize } from '../utils/schemas';

export type OnyksLoadingBarRadius = 'none' | 's' | 'm' | 'l' | 'xl';

@customElement('onyks-loading-bar')
export class OnyksLoadingBar extends LitElement
{
    @property({ type: Number, reflect: true })
    value = 0;

    @property({ type: Number, reflect: true })
    max = 100;

    @property({ type: Boolean, reflect: true })
    indeterminate = false;

    @property({ type: String, reflect: true })
    background: OnyksBackground = 'accent';

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    radius: OnyksLoadingBarRadius = 'xl';

    @property({ type: Boolean, reflect: true })
    striped = false;

    @property({ type: Boolean, reflect: true })
    animated = false;

    @property({ type: Boolean, reflect: true, attribute: 'show-value' })
    showValue = false;

    @property({ type: String })
    label = 'Progress';

    private _complete: boolean | null = null;

    connectedCallback()
    {
        super.connectedCallback();

        if (!this.hasAttribute('role'))
        {
            this.setAttribute('role', 'progressbar');
        }
    }

    get percentage()
    {
        const max = Number(this.max);
        const value = Number(this.value);

        if (!(max > 0) || !Number.isFinite(value))
        {
            return 0;
        }

        return Math.min(100, Math.max(0, (value / max) * 100));
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('value') || changed.has('max') || changed.has('indeterminate') || changed.has('label'))
        {
            const percent = String(Math.round(this.percentage));
            this._aria('aria-label', this.label);
            this._aria('aria-valuemin', '0');
            this._aria('aria-valuemax', '100');
            this._aria('aria-valuenow', this.indeterminate ? null : percent);
            this._aria('aria-valuetext', this.indeterminate ? null : `${percent}%`);
        }
    }

    private _aria(name: string, value: string | null)
    {
        if (value === null || value === '')
        {
            this.removeAttribute(name);
        }
        else
        {
            this.setAttribute(name, value);
        }
    }

    protected updated()
    {
        const complete = !this.indeterminate && this.percentage >= 100;

        if (complete && this._complete === false)
        {
            this.dispatchEvent(new CustomEvent('complete', { bubbles: true, composed: true }));
        }

        this._complete = complete;
    }

    render()
    {
        const percent = this.percentage;

        return html`
            <div class="track" part="track">
                <div
                    class=${classMap({ fill: true, striped: this.striped, animated: this.striped && this.animated })}
                    part="fill"
                    style=${styleMap(this.indeterminate ? {} : { width: `${percent}%` })}
                ></div>
            </div>
            ${this.showValue && !this.indeterminate
                ? html`<span class="value" part="value" aria-hidden="true">${Math.round(percent)}%</span>`
                : nothing}
        `;
    }

    static styles = [css`
        :host
        {
            display: flex;
            align-items: center;
            gap: var(--onyks-spacing-md, 8px);
            width: 100%;
            font-family: var(--onyks-font);
            --_height: 8px;
        }

        :host([size="s"]) { --_height: 4px; }
        :host([size="m"]) { --_height: 8px; }
        :host([size="l"]) { --_height: 12px; }
        :host([size="xl"]) { --_height: 16px; }

        .track
        {
            position: relative;
            flex: 1;
            height: var(--_height);
            overflow: hidden;
            background-color: color-mix(in srgb, var(--onyks-on-surface) 12%, transparent);
        }

        .fill
        {
            height: 100%;
            border-radius: inherit;
            transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.2s ease;
        }

        :host([indeterminate]) .fill
        {
            position: absolute;
            inset-block: 0;
            width: 40%;
            animation: indeterminate 1.4s cubic-bezier(0.65, 0, 0.35, 1) infinite;
        }

        .fill.striped
        {
            background-image: linear-gradient(
                45deg,
                rgb(255 255 255 / 0.18) 25%,
                transparent 25%,
                transparent 50%,
                rgb(255 255 255 / 0.18) 50%,
                rgb(255 255 255 / 0.18) 75%,
                transparent 75%,
                transparent
            );
            background-size: 1rem 1rem;
        }

        .fill.animated
        {
            animation: stripes 1s linear infinite;
        }

        :host([indeterminate]) .fill.animated
        {
            animation: indeterminate 1.4s cubic-bezier(0.65, 0, 0.35, 1) infinite, stripes 1s linear infinite;
        }

        .value
        {
            min-width: 4ch;
            text-align: end;
            font-size: var(--onyks-size-sm, 12px);
            font-variant-numeric: tabular-nums;
            color: var(--onyks-on-surface);
        }

        :host([radius="none"]) .track
        {
            border-radius: 0;
        }

        @keyframes stripes
        {
            from { background-position: 1rem 0; }
            to { background-position: 0 0; }
        }

        @keyframes indeterminate
        {
            from { left: -40%; }
            to { left: 100%; }
        }

        @media (prefers-reduced-motion: reduce)
        {
            .fill
            {
                transition: none;
            }

            .fill.animated
            {
                animation: none;
            }

            :host([indeterminate]) .fill,
            :host([indeterminate]) .fill.animated
            {
                animation: indeterminate 3s linear infinite;
            }
        }
    `, OnyksStyles.radius('.track'), OnyksStyles.background(' .fill')];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-loading-bar': OnyksLoadingBar
    }
}
