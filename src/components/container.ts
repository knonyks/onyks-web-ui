import { LitElement, css, html, unsafeCSS, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';

export type OnyksContainerType = 'stack' | 'group' | 'grid';
export type OnyksContainerSpacing = 'none' | 's' | 'm' | 'l' | 'xl';
export type OnyksContainerAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type OnyksContainerJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

const MAX_SPAN = 12;

const spanRules = unsafeCSS(Array.from({ length: MAX_SPAN }, (_, i) => `
    :host([type="grid"]) ::slotted([subcols="${i + 1}"]) { grid-column: span ${i + 1}; }
    :host([type="grid"]) ::slotted([subrows="${i + 1}"]) { grid-row: span ${i + 1}; }
`).join(''));

@customElement('onyks-container')
export class OnyksContainer extends LitElement
{
    @property({ type: String, reflect: true })
    type: OnyksContainerType = 'stack';

    @property({ type: String, reflect: true })
    gap: OnyksContainerSpacing | '' = '';

    @property({ type: String, reflect: true })
    padding: OnyksContainerSpacing | '' = '';

    @property({ type: String, reflect: true })
    align: OnyksContainerAlign = 'stretch';

    @property({ type: String, reflect: true })
    justify: OnyksContainerJustify = 'start';

    @property({ type: Number, reflect: true })
    cols = 0;

    @property({ type: Number, reflect: true })
    rows = 0;

    @property({ type: String, reflect: true, attribute: 'min-col-width' })
    minColWidth = '';

    @property({ type: Boolean, reflect: true })
    nowrap = false;

    @property({ type: Number, reflect: true, attribute: 'mobile-breakpoint' })
    mobileBreakpoint = 0;

    @property({ type: Boolean, reflect: true })
    collapsed = false;

    private _resizeObserver = new ResizeObserver(() => this._checkWidth());

    connectedCallback()
    {
        super.connectedCallback();
        this._resizeObserver.observe(this);
    }

    disconnectedCallback()
    {
        super.disconnectedCallback();
        this._resizeObserver.disconnect();
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('cols') || changed.has('rows') || changed.has('minColWidth'))
        {
            const cols = Math.max(0, Math.floor(Number(this.cols) || 0));
            const rows = Math.max(0, Math.floor(Number(this.rows) || 0));

            this.style.setProperty('--_cols', this.minColWidth
                ? `repeat(auto-fit, minmax(min(${this.minColWidth}, 100%), 1fr))`
                : `repeat(${cols || 1}, minmax(0, 1fr))`);

            if (rows > 0)
            {
                this.style.setProperty('--_rows', `repeat(${rows}, minmax(0, 1fr))`);
            }
            else
            {
                this.style.removeProperty('--_rows');
            }
        }

        if (changed.has('mobileBreakpoint'))
        {
            this._checkWidth();
        }
    }

    private _checkWidth()
    {
        this.collapsed = this.mobileBreakpoint > 0 && this.isConnected && this.clientWidth <= this.mobileBreakpoint;
    }

    render()
    {
        return html`<slot></slot>`;
    }

    static styles = [css`
        :host
        {
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
            min-width: 0;
        }

        :host([hidden])
        {
            display: none;
        }

        :host([type="group"])
        {
            flex-direction: row;
            flex-wrap: wrap;
        }

        :host([type="group"][nowrap])
        {
            flex-wrap: nowrap;
        }

        :host([type="grid"])
        {
            display: grid;
            grid-template-columns: var(--_cols, minmax(0, 1fr));
            grid-template-rows: var(--_rows, none);
        }

        :host([gap="none"]) { gap: 0; }
        :host([gap="s"]) { gap: var(--onyks-spacing-sm, 8px); }
        :host([gap="m"]) { gap: var(--onyks-spacing-md, 16px); }
        :host([gap="l"]) { gap: var(--onyks-spacing-lg, 24px); }
        :host([gap="xl"]) { gap: var(--onyks-spacing-xl, 32px); }

        :host([padding="none"]) { padding: 0; }
        :host([padding="s"]) { padding: var(--onyks-spacing-sm, 8px); }
        :host([padding="m"]) { padding: var(--onyks-spacing-md, 16px); }
        :host([padding="l"]) { padding: var(--onyks-spacing-lg, 24px); }
        :host([padding="xl"]) { padding: var(--onyks-spacing-xl, 32px); }

        :host([align="start"]) { align-items: flex-start; }
        :host([align="center"]) { align-items: center; }
        :host([align="end"]) { align-items: flex-end; }
        :host([align="stretch"]) { align-items: stretch; }
        :host([align="baseline"]) { align-items: baseline; }

        :host([justify="start"]) { justify-content: flex-start; }
        :host([justify="center"]) { justify-content: center; }
        :host([justify="end"]) { justify-content: flex-end; }
        :host([justify="between"]) { justify-content: space-between; }
        :host([justify="around"]) { justify-content: space-around; }
        :host([justify="evenly"]) { justify-content: space-evenly; }

        ::slotted(*)
        {
            box-sizing: border-box;
            min-width: 0;
        }

        :host([collapsed][type="grid"])
        {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: none;
        }

        :host([collapsed][type="group"])
        {
            flex-direction: column;
            align-items: stretch;
        }
    `, css`${spanRules}`, css`
        :host([collapsed][type="grid"]) ::slotted(*)
        {
            grid-column: auto;
            grid-row: auto;
        }
    `];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-container': OnyksContainer
    }
}
