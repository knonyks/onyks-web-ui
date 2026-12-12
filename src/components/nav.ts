import { LitElement, html, css, type PropertyValues } from 'lit';
import { customElement, property, state, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { OnyksStyles } from '../utils/styles';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

export type OnyksNavCollapse = 'auto' | 'always' | 'never';
export type OnyksNavAlign = 'start' | 'center' | 'end';

@customElement('onyks-nav')
export class OnyksNav extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: Number, reflect: true, attribute: 'mobile-breakpoint' })
    mobileBreakpoint = 900;

    @property({ type: String, reflect: true })
    collapse: OnyksNavCollapse = 'auto';

    @property({ type: String, reflect: true })
    align: OnyksNavAlign = 'center';

    @property({ type: String })
    label = 'Main';

    @property({ attribute: 'auto-select', converter: { fromAttribute: (value: string | null) => value !== 'false' } })
    autoSelect = true;

    @property({ type: Boolean, reflect: true })
    open = false;

    @property({ type: Boolean, reflect: true })
    collapsed = false;

    @state() private _filled: Record<string, boolean> = {};

    @query('.bar') private _bar!: HTMLElement;
    @query('.toggle') private _toggle?: HTMLButtonElement;

    private _requiredWidth = 0;
    private _frame = 0;
    private _resizeObserver = new ResizeObserver(() => this._scheduleEvaluate());
    private _lastChildren: [Element, string][] = [];

    connectedCallback()
    {
        super.connectedCallback();
        this._resizeObserver.observe(this);
        this.addEventListener('click', this._handleClick);
        this.addEventListener('keydown', this._handleKeydown);
    }

    disconnectedCallback()
    {
        super.disconnectedCallback();
        this._resizeObserver.disconnect();
        this.removeEventListener('click', this._handleClick);
        this.removeEventListener('keydown', this._handleKeydown);
        document.removeEventListener('pointerdown', this._handleOutsidePointer);
        cancelAnimationFrame(this._frame);
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (!this.hasUpdated && this.collapse === 'auto' && this.isConnected)
        {
            this.collapsed = this.mobileBreakpoint > 0 && this.clientWidth <= this.mobileBreakpoint;
        }
        else if (!this.hasUpdated)
        {
            this.collapsed = this.collapse === 'always';
        }

        if (changed.has('collapsed') && !this.collapsed)
        {
            this.open = false;
        }
    }

    protected updated(changed: PropertyValues<this>)
    {
        if (changed.has('mobileBreakpoint') || changed.has('collapse') || changed.has('size'))
        {
            this._requiredWidth = 0;
            this._scheduleEvaluate();
        }

        if (changed.has('open'))
        {
            if (this.open)
            {
                document.addEventListener('pointerdown', this._handleOutsidePointer);
            }
            else
            {
                document.removeEventListener('pointerdown', this._handleOutsidePointer);
            }

            if (changed.get('open') !== undefined)
            {
                this.dispatchEvent(new CustomEvent('menu-toggle', { detail: { open: this.open }, bubbles: true, composed: true }));
            }
        }
    }

    toggleMenu(force?: boolean)
    {
        this.open = force ?? !this.open;
    }

    private _scheduleEvaluate()
    {
        cancelAnimationFrame(this._frame);
        this._frame = requestAnimationFrame(() => this._evaluate());
    }

    private async _evaluate()
    {
        if (this.collapse !== 'auto')
        {
            this.collapsed = this.collapse === 'always';
            return;
        }

        const width = this.clientWidth;
        const belowBreakpoint = this.mobileBreakpoint > 0 && width <= this.mobileBreakpoint;
        const tooNarrow = this._requiredWidth > 0 && width < this._requiredWidth;

        this.collapsed = belowBreakpoint || tooNarrow;

        if (this.collapsed)
        {
            return;
        }

        await this.updateComplete;

        if (this._bar && this._bar.scrollWidth > this._bar.clientWidth + 1)
        {
            this._requiredWidth = this._bar.scrollWidth + (width - this._bar.clientWidth);
            this.collapsed = true;
        }
        else
        {
            this._requiredWidth = 0;
        }
    }

    private _handleSlotChange()
    {
        const children: [Element, string][] = Array.from(this.children).map((el) => [el, el.getAttribute('slot') ?? '']);
        const changed = children.length !== this._lastChildren.length
            || children.some(([el, slot], i) => this._lastChildren[i][0] !== el || this._lastChildren[i][1] !== slot);

        if (!changed)
        {
            return;
        }

        this._lastChildren = children;

        const filled: Record<string, boolean> = {};
        children.forEach(([el, slot]) =>
        {
            filled[slot === '' ? 'start' : slot] = true;
            this._resizeObserver.observe(el);
        });
        this._filled = filled;

        this._requiredWidth = 0;
        this._scheduleEvaluate();
    }

    private get _navItems(): HTMLElement[]
    {
        return Array.from(this.querySelectorAll<HTMLElement>(':scope > [slot="nav"]'));
    }

    private _handleClick = (e: MouseEvent) =>
    {
        const item = this._navItems.find((el) => e.composedPath().includes(el));

        if (!item)
        {
            return;
        }

        if (this.autoSelect)
        {
            this._navItems.forEach((el) =>
            {
                el.removeAttribute('selected');
                el.removeAttribute('aria-current');
            });
            item.setAttribute('selected', '');
            item.setAttribute('aria-current', 'page');
        }

        this.dispatchEvent(new CustomEvent('nav-select', { detail: { item }, bubbles: true, composed: true }));

        if (this.collapsed)
        {
            this.open = false;
        }
    };

    private _handleKeydown = (e: KeyboardEvent) =>
    {
        if (e.key === 'Escape' && this.open)
        {
            e.stopPropagation();
            this.open = false;
            this._toggle?.focus();
        }
    };

    private _handleOutsidePointer = (e: PointerEvent) =>
    {
        if (!e.composedPath().includes(this))
        {
            this.open = false;
        }
    };

    render()
    {
        const navSlot = html`<slot name="nav" @slotchange=${this._handleSlotChange}></slot>`;
        const endSlot = html`<slot name="end" @slotchange=${this._handleSlotChange}></slot>`;
        const { start, nav, end, persistent } = this._filled;

        return html`
            <nav class="bar onyks-size" part="bar" aria-label=${this.label}>
                <div class=${classMap({ start: true, empty: !start })}>
                    <slot name="start" @slotchange=${this._handleSlotChange}></slot>
                    <slot @slotchange=${this._handleSlotChange}></slot>
                </div>

                ${this.collapsed
                    ? html`<div class="spacer"></div>`
                    : html`
                        <div class="links">${navSlot}</div>
                        <div class=${classMap({ end: true, empty: !end })}>${endSlot}</div>
                    `}

                <div class=${classMap({ persistent: true, empty: !persistent })}>
                    <slot name="persistent" @slotchange=${this._handleSlotChange}></slot>
                </div>

                ${this.collapsed && (nav || end)
                    ? html`
                        <button
                            class="toggle onyks-icon"
                            part="toggle"
                            type="button"
                            aria-expanded=${this.open ? 'true' : 'false'}
                            aria-controls="menu"
                            aria-label=${this.open ? 'Close menu' : 'Open menu'}
                            @click=${() => this.toggleMenu()}
                        >${OnyksIcons.char(this.open ? 'F62A' : 'F479')}</button>
                    `
                    : ''}
            </nav>

            ${this.collapsed
                ? html`
                    <div id="menu" class=${classMap({ menu: true, open: this.open })} part="menu" .inert=${!this.open}>
                        <div class="menuInner">
                            <div class="menuScroll onyks-scrollbar onyks-size">
                                <div class=${classMap({ menuNav: true, empty: !nav })}>${navSlot}</div>
                                <div class=${classMap({ menuEnd: true, empty: !end })}>${endSlot}</div>
                            </div>
                        </div>
                    </div>
                `
                : ''}
        `;
    }

    static styles = [css`
        :host
        {
            --onyks-nav-height: 64px;

            display: block;
            width: 100%;
            position: relative;
            z-index: var(--onyks-nav-z-index, 10);
            box-sizing: border-box;
            background-color: var(--onyks-surface-1);
            color: var(--onyks-on-surface-1);
            border-bottom: 1px solid var(--onyks-surface-1-border);
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
            font-family: var(--onyks-font);
        }

        :host([size="s"]) { --onyks-nav-height: 50px; }
        :host([size="m"]) { --onyks-nav-height: 64px; }
        :host([size="l"]) { --onyks-nav-height: 72px; }
        :host([size="xl"]) { --onyks-nav-height: 80px; }

        *
        {
            box-sizing: border-box;
        }

        .bar
        {
            height: var(--onyks-nav-height);
            display: flex;
            align-items: center;
            gap: var(--onyks-spacing-md);
            padding: 0 var(--onyks-spacing-md);
            overflow: hidden;
        }

        .start, .end, .persistent
        {
            display: flex;
            align-items: center;
            gap: var(--onyks-spacing-sm);
            height: 100%;
            flex: 0 0 auto;
        }

        .links
        {
            display: flex;
            align-items: stretch;
            height: 100%;
            flex: 1 0 auto;
            justify-content: center;
        }

        :host([align="start"]) .links { justify-content: flex-start; }
        :host([align="end"]) .links { justify-content: flex-end; }

        :host([collapse="never"]) .links
        {
            flex: 1 1 auto;
            min-width: 0;
            overflow-x: auto;
            scrollbar-width: none;
        }

        .spacer
        {
            flex: 1;
        }

        ::slotted([slot="start"]),
        ::slotted([slot="end"]),
        ::slotted([slot="persistent"])
        {
            flex-shrink: 0;
        }

        ::slotted([slot="nav"])
        {
            display: flex;
            align-items: center;
            flex-shrink: 0;
            margin: 0;
            padding: 0 var(--onyks-spacing-md);
            border: none;
            border-bottom: 3px solid transparent;
            background: transparent;
            color: inherit;
            font: inherit;
            white-space: nowrap;
            text-decoration: none;
            cursor: pointer;
            transition: background-color 0.2s ease, border-color 0.2s ease;
        }

        ::slotted([slot="nav"]:hover)
        {
            background-color: var(--onyks-surface-1-hover);
        }

        ::slotted([slot="nav"][selected])
        {
            background-color: var(--onyks-surface-1-selected);
            border-bottom-color: var(--onyks-accent);
        }

        ::slotted([slot="nav"]:focus-visible)
        {
            outline: 2px solid var(--onyks-info);
            outline-offset: -2px;
        }

        .toggle
        {
            flex: 0 0 auto;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 60%;
            aspect-ratio: 1 / 1;
            padding: 0;
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-md);
            background: transparent;
            color: inherit;
            font-size: 1.2em;
            cursor: pointer;
            transition: background-color 0.2s ease;
        }

        .toggle:hover,
        .toggle[aria-expanded="true"]
        {
            background: var(--onyks-surface-1-hover);
        }

        .toggle:focus-visible
        {
            outline: 2px solid var(--onyks-info);
            outline-offset: 2px;
        }

        .menu
        {
            position: absolute;
            top: 100%;
            left: 0;
            width: 100%;
            display: grid;
            grid-template-rows: 0fr;
            transition: grid-template-rows 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            background-color: var(--onyks-surface-1);
            border-bottom-left-radius: var(--onyks-radius-md);
            border-bottom-right-radius: var(--onyks-radius-md);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        }

        .menu.open
        {
            grid-template-rows: 1fr;
            border-top: 1px solid var(--onyks-surface-1-border);
        }

        .menuInner
        {
            overflow: hidden;
        }

        .menuScroll
        {
            max-height: calc(80vh - var(--onyks-nav-height));
            overflow-y: auto;
        }

        .menuNav
        {
            display: flex;
            flex-direction: column;
        }

        .menuEnd
        {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: var(--onyks-spacing-sm);
            padding: var(--onyks-spacing-md);
        }

        .menuNav:not(.empty) + .menuEnd
        {
            border-top: 1px solid var(--onyks-surface-1-border);
        }

        .empty
        {
            display: none;
        }

        :host([collapsed]) ::slotted([slot="nav"])
        {
            width: 100%;
            padding: var(--onyks-spacing-md);
            border-bottom: none;
            border-left: 4px solid transparent;
        }

        :host([collapsed]) ::slotted([slot="nav"][selected])
        {
            border-left-color: var(--onyks-accent);
            background-color: var(--onyks-surface-1-hover);
        }

        @media (prefers-reduced-motion: reduce)
        {
            .menu, ::slotted([slot="nav"]), .toggle
            {
                transition: none;
            }
        }
    `, OnyksIcons.style, OnyksStyles.size('.onyks-size'), OnyksStyles.scroll('.onyks-scrollbar')];
}
