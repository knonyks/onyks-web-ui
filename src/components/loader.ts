import { LitElement, html, css, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { lockScroll, unlockScroll } from '../utils/scroll-lock';
import type { OnyksSize } from '../utils/schemas';

@customElement('onyks-loader')
export class OnyksLoader extends LitElement
{
    @property({ type: Boolean, reflect: true })
    loading = false;

    @property({ type: Boolean, reflect: true, attribute: 'full-page' })
    fullPage = false;

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String })
    label = 'Loading';

    @property({ type: Number })
    delay = 0;

    @property({ type: Boolean, attribute: 'reset-scroll' })
    resetScroll = false;

    @property({ type: String, attribute: 'scroll-container' })
    scrollContainer = '';

    @state() private _visible = false;
    @state() private _hasText = false;

    private _timer?: ReturnType<typeof setTimeout>;
    private _locked = false;
    private _busy: Element | null = null;

    connectedCallback()
    {
        super.connectedCallback();

        if (this.loading && this.hasUpdated)
        {
            this._start();
        }
    }

    disconnectedCallback()
    {
        super.disconnectedCallback();
        this._stop();
        this._visible = false;
        this._syncScrollLock();
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('loading'))
        {
            if (this.loading)
            {
                this._start();
            }
            else if (changed.get('loading'))
            {
                const wasVisible = this._visible;
                this._stop();
                this._visible = false;

                if (wasVisible && this.resetScroll)
                {
                    requestAnimationFrame(() => this._resetScroll());
                }
            }
        }
    }

    protected updated()
    {
        this._syncScrollLock();
    }

    private _start()
    {
        clearTimeout(this._timer);

        if (!this.fullPage && this.parentElement)
        {
            this._busy = this.parentElement;
            this._busy.setAttribute('aria-busy', 'true');
        }

        if (this.delay > 0)
        {
            this._timer = setTimeout(() => (this._visible = true), this.delay);
        }
        else
        {
            this._visible = true;
        }
    }

    private _stop()
    {
        clearTimeout(this._timer);
        this._busy?.removeAttribute('aria-busy');
        this._busy = null;
    }

    private _syncScrollLock()
    {
        const lock = this._visible && this.fullPage && this.isConnected;

        if (lock && !this._locked)
        {
            lockScroll();
            this._locked = true;
        }
        else if (!lock && this._locked)
        {
            unlockScroll();
            this._locked = false;
        }
    }

    private _resetScroll()
    {
        const target = this.scrollContainer ? document.querySelector(this.scrollContainer) : null;
        (target ?? window).scrollTo({ top: 0, behavior: 'instant' });
    }

    render()
    {
        return html`
            <div
                class=${classMap({ overlay: true, visible: this._visible })}
                part="overlay"
                aria-hidden=${this._visible ? 'false' : 'true'}
            >
                <span class="spinner" part="spinner"></span>
                <span class="text" part="text" ?hidden=${!this._hasText}>
                    <slot @slotchange=${(e: Event) => (this._hasText = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== ''))}></slot>
                </span>
            </div>
            <span class="sr-only" role="status">${this._visible ? this.label : ''}</span>
        `;
    }

    static styles = css`
        :host
        {
            display: contents;
            --_size: 32px;
        }

        :host([size="s"]) { --_size: 20px; }
        :host([size="m"]) { --_size: 32px; }
        :host([size="l"]) { --_size: 48px; }
        :host([size="xl"]) { --_size: 64px; }

        .overlay
        {
            position: absolute;
            inset: 0;
            z-index: 10;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: var(--onyks-spacing-lg, 12px);
            border-radius: inherit;
            background: color-mix(in srgb, var(--onyks-surface) 80%, transparent);
            backdrop-filter: blur(2px);
            color: var(--onyks-on-surface);
            font-family: var(--onyks-font);
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transition: opacity 0.2s ease, visibility 0.2s ease;
        }

        .overlay.visible
        {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
        }

        :host([full-page]) .overlay
        {
            position: fixed;
            z-index: 9999;
            border-radius: 0;
        }

        .spinner
        {
            box-sizing: border-box;
            width: var(--_size);
            height: var(--_size);
            border: max(2px, calc(var(--_size) / 10)) solid color-mix(in srgb, var(--onyks-on-surface) 15%, transparent);
            border-top-color: var(--onyks-loader-color, var(--onyks-accent));
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
        }

        .text
        {
            font-size: var(--onyks-size-sm, 14px);
            opacity: 0.85;
        }

        [hidden]
        {
            display: none !important;
        }

        .sr-only
        {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
            white-space: nowrap;
        }

        @keyframes spin
        {
            to
            {
                transform: rotate(360deg);
            }
        }

        @media (prefers-reduced-motion: reduce)
        {
            .spinner
            {
                animation-duration: 1.6s;
            }

            .overlay
            {
                transition: none;
            }
        }
    `;
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-loader': OnyksLoader
    }
}
