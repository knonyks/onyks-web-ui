import { LitElement, css, html, nothing, svg, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import type { OnyksSize } from '../utils/schemas';

export type OnyksWindowButtonType = 'minimize' | 'maximize' | 'restore' | 'close';
export type OnyksWindowControl = 'minimize' | 'maximize' | 'close';
export type OnyksWindowVariant = 'windows' | 'mac';
export type OnyksWindowLabels = Partial<Record<OnyksWindowButtonType | 'controls', string>>;

/** Older / alternative names accepted in the `type` attribute. */
const TYPE_ALIASES: Record<string, OnyksWindowButtonType> = {
    minimalize: 'minimize',
    fullscreen: 'maximize',
    zoom: 'maximize'
};

const LABELS: Record<OnyksWindowButtonType, string> = {
    minimize: 'Minimize',
    maximize: 'Maximize',
    restore: 'Restore',
    close: 'Close'
};

/** Thin, pixel-aligned glyphs in a 10×10 box (Windows style). */
const WINDOWS_ICONS: Record<OnyksWindowButtonType, ReturnType<typeof svg>> = {
    minimize: svg`<path d="M0 5.5h10" />`,
    maximize: svg`<rect x="0.5" y="0.5" width="9" height="9" />`,
    restore: svg`<path d="M2.5 2.5V0.5h7v7h-2" /><rect x="0.5" y="2.5" width="7" height="7" />`,
    close: svg`<path d="M0.5 0.5l9 9M9.5 0.5l-9 9" />`
};

/** Small glyphs shown inside the coloured circles on hover (macOS style). */
const MAC_ICONS: Record<OnyksWindowButtonType, ReturnType<typeof svg>> = {
    minimize: svg`<path d="M2 5h6" />`,
    maximize: svg`<path d="M5 2v6M2 5h6" />`,
    restore: svg`<path d="M2 5h6" />`,
    close: svg`<path d="M2.5 2.5l5 5M7.5 2.5l-5 5" />`
};


@customElement('onyks-window-button')
export class OnyksWindowButton extends LitElement
{
    static override shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

    @property({ type: String, reflect: true })
    type: OnyksWindowButtonType = 'close';

    @property({ type: String, reflect: true })
    variant: OnyksWindowVariant = 'windows';

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: Boolean, reflect: true })
    inactive = false;

    @property({ type: String })
    label = '';

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('type'))
        {
            const normalized = TYPE_ALIASES[this.type] ?? this.type;

            if (normalized !== this.type)
            {
                this.type = normalized;
            }
        }
    }

    render()
    {
        const type = LABELS[this.type] ? this.type : 'close';
        const icon = (this.variant === 'mac' ? MAC_ICONS : WINDOWS_ICONS)[type];

        return html`
            <button
                part="button"
                type="button"
                aria-label=${this.label || LABELS[type]}
                title=${this.label || LABELS[type]}
                ?disabled=${this.disabled}
            >
                <svg viewBox="0 0 10 10" aria-hidden="true" focusable="false">${icon}</svg>
            </button>
        `;
    }

    static styles = css`
        :host
        {
            --_height: 32px;
            display: inline-flex;
            height: var(--onyks-window-bar-height, var(--_height));
            -webkit-app-region: no-drag;
            app-region: no-drag;
        }

        :host([size="s"]) { --_height: 28px; }
        :host([size="m"]) { --_height: 32px; }
        :host([size="l"]) { --_height: 40px; }
        :host([size="xl"]) { --_height: 48px; }

        button
        {
            all: unset;
            box-sizing: border-box;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: default;
            color: inherit;
            transition: background-color 0.1s ease, color 0.1s ease, opacity 0.1s ease;
        }

        svg
        {
            fill: none;
            stroke: currentColor;
            stroke-width: 1;
            shape-rendering: crispEdges;
        }

        button:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: -2px;
        }

        button:disabled
        {
            opacity: 0.4;
            pointer-events: none;
        }

        :host([variant="windows"]) button
        {
            width: calc(var(--onyks-window-bar-height, var(--_height)) * 1.45);
            height: 100%;
        }

        :host([variant="windows"]) svg
        {
            width: 10px;
            height: 10px;
        }

        :host([variant="windows"]) button:hover
        {
            background-color: var(--onyks-window-button-hover, rgba(127, 127, 127, 0.18));
        }

        :host([variant="windows"]) button:active
        {
            background-color: var(--onyks-window-button-active, rgba(127, 127, 127, 0.28));
        }

        :host([variant="windows"][type="close"]) button:hover,
        :host([variant="windows"][type="close"]) button:focus-visible
        {
            background-color: var(--onyks-window-close-hover, #c42b1c);
            color: #fff;
        }

        :host([variant="windows"][type="close"]) button:active
        {
            background-color: var(--onyks-window-close-active, #b22a1b);
            color: #fff;
        }

        :host([variant="mac"])
        {
            align-items: center;
        }

        :host([variant="mac"]) button
        {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            color: rgba(0, 0, 0, 0.55);
            box-shadow: inset 0 0 0 0.5px rgba(0, 0, 0, 0.18);
        }

        :host([variant="mac"]) svg
        {
            width: 8px;
            height: 8px;
            stroke-width: 1.3;
            shape-rendering: geometricPrecision;
            opacity: var(--onyks-window-glyph-opacity, 0);
            transition: opacity 0.1s ease;
        }

        :host([variant="mac"]:hover) svg,
        :host([variant="mac"]) button:focus-visible svg
        {
            opacity: 1;
        }

        :host([variant="mac"]) button:active
        {
            filter: brightness(0.85);
        }

        :host([variant="mac"][type="close"]) button { background-color: #ff5f57; }
        :host([variant="mac"][type="minimize"]) button { background-color: #febc2e; }
        :host([variant="mac"][type="maximize"]) button,
        :host([variant="mac"][type="restore"]) button { background-color: #28c840; }

        :host([variant="mac"][size="l"]) button,
        :host([variant="mac"][size="xl"]) button
        {
            width: 14px;
            height: 14px;
        }

        :host([variant="mac"][inactive]) button
        {
            background-color: var(--onyks-surface-1-border, #ccc);
        }

        @media (prefers-reduced-motion: reduce)
        {
            button, svg { transition: none; }
        }
    `;
}

@customElement('onyks-window-bar')
export class OnyksWindowBar extends LitElement
{
    @property({ type: String, reflect: true })
    heading = '';

    @property({ type: String, reflect: true })
    variant: OnyksWindowVariant = 'windows';

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    controls = 'minimize maximize close';

    @property({ type: Boolean, reflect: true })
    maximized = false;

    @property({ type: Boolean, reflect: true })
    inactive = false;

    @property({ attribute: false })
    labels: OnyksWindowLabels = {};

    @property({ type: Boolean, reflect: true })
    radius = false;

    @property({ type: Boolean, reflect: true })
    border = false;

    @state() private _customTitle = false;

    private _handleTitleSlotChange(e: Event)
    {
        const nodes = (e.target as HTMLSlotElement).assignedNodes({ flatten: true });
        this._customTitle = nodes.some((node) => node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim() !== '');
    }

    private get _controls(): OnyksWindowControl[]
    {
        const requested = new Set(this.controls.split(/\s+/).map((c) => TYPE_ALIASES[c] ?? c));
        const order: OnyksWindowControl[] = this.variant === 'mac'
            ? ['close', 'minimize', 'maximize']
            : ['minimize', 'maximize', 'close'];

        return order.filter((c) => requested.has(c));
    }

    private _emit(name: string, detail?: object)
    {
        return this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable: true }));
    }

    private _toggleMaximize()
    {
        if (!this._controls.includes('maximize'))
        {
            return;
        }

        const next = !this.maximized;

        if (this._emit('window-maximize', { maximized: next }))
        {
            this.maximized = next;
        }
    }

    private _handleControl(control: OnyksWindowControl)
    {
        if (control === 'maximize')
        {
            this._toggleMaximize();
        }
        else
        {
            this._emit(`window-${control}`);
        }
    }

    private _handleDblClick(e: MouseEvent)
    {
        const path = e.composedPath();
        const interactive = path.some((el) => el instanceof HTMLElement && (el.matches('button, a, input, onyks-window-button') || el.slot === 'actions'));

        if (!interactive)
        {
            this._toggleMaximize();
        }
    }

    private _renderControls()
    {
        const controls = this._controls;

        if (!controls.length)
        {
            return nothing;
        }

        return html`
            <div class="controls" part="controls" role="group" aria-label=${this.labels.controls ?? 'Window controls'}>
                ${controls.map((control) =>
                {
                    const type = control === 'maximize' && this.maximized ? 'restore' : control;

                    return html`
                        <onyks-window-button
                            type=${type}
                            label=${this.labels[type] ?? ''}
                            variant=${this.variant}
                            size=${this.size}
                            ?inactive=${this.inactive}
                            @click=${() => this._handleControl(control)}
                        ></onyks-window-button>
                    `;
                })}
            </div>
        `;
    }

    render()
    {
        const mac = this.variant === 'mac';

        return html`
            <div class="bar" part="bar" @dblclick=${this._handleDblClick}>
                ${mac ? this._renderControls() : nothing}

                <div class="title" part="title">
                    <span class="icon"><slot name="icon"></slot></span>
                    <span class="text">${this._customTitle ? nothing : this.heading}<slot @slotchange=${this._handleTitleSlotChange}></slot></span>
                </div>

                <div class="actions"><slot name="actions"></slot></div>

                ${mac ? nothing : this._renderControls()}
            </div>
        `;
    }

    static styles = css`
        :host
        {
            --_height: 32px;
            --onyks-window-bar-height: var(--_height);

            display: block;
            width: 100%;
            box-sizing: border-box;
            background-color: var(--onyks-window-bar-background, var(--onyks-surface-1));
            color: var(--onyks-on-surface-1);
            font-family: var(--onyks-font, system-ui, sans-serif);
            user-select: none;
            -webkit-user-select: none;
            -webkit-app-region: drag;
            app-region: drag;
            overflow: hidden;
        }

        :host([size="s"]) { --_height: 28px; font-size: 12px; }
        :host([size="m"]) { --_height: 32px; font-size: 12px; }
        :host([size="l"]) { --_height: 40px; font-size: 14px; }
        :host([size="xl"]) { --_height: 48px; font-size: 16px; }

        :host([border])
        {
            border: 1px solid var(--onyks-surface-1-border);
        }

        :host([radius])
        {
            border-top-left-radius: var(--onyks-radius-md, 8px);
            border-top-right-radius: var(--onyks-radius-md, 8px);
        }

        .bar
        {
            display: flex;
            align-items: center;
            height: var(--_height);
        }

        .title
        {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 0 12px;
        }

        .icon
        {
            display: inline-flex;
            align-items: center;
        }

        .icon ::slotted(*)
        {
            max-height: calc(var(--_height) * 0.5);
            width: auto;
            display: block;
        }

        .text
        {
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        .actions
        {
            display: flex;
            align-items: center;
            gap: 4px;
            padding: 0 4px;
        }

        .actions ::slotted(*)
        {
            -webkit-app-region: no-drag;
            app-region: no-drag;
        }

        .controls
        {
            display: flex;
            align-items: center;
            height: 100%;
            flex: 0 0 auto;
        }

        :host([variant="mac"]) .controls
        {
            gap: 8px;
            padding: 0 12px;
        }

        :host([variant="mac"]) .controls:hover
        {
            --onyks-window-glyph-opacity: 1;
        }

        :host([variant="mac"]) .title
        {
            justify-content: center;
            font-weight: 600;
        }

        :host([variant="mac"]) .actions
        {
            min-width: calc(3 * 12px + 2 * 8px + 24px);
            justify-content: flex-end;
        }

        :host([inactive]) .title,
        :host([inactive][variant="windows"]) .controls
        {
            opacity: 0.55;
        }
    `;
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-window-button': OnyksWindowButton,
        'onyks-window-bar': OnyksWindowBar
    }
}
