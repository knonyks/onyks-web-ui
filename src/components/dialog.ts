import { LitElement, html, css, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { OnyksStyles } from '../utils/styles';

export type OnyksDialogSize = 's' | 'm' | 'l' | 'xl' | 'full';

export type OnyksDialogCloseReason = 'close-button' | 'button' | 'backdrop' | 'escape' | 'method';

export interface OnyksDialogCloseDetail
{
    reason: OnyksDialogCloseReason;
    returnValue: string;
}

let scrollLocks = 0;

function lockScroll()
{
    if (scrollLocks++ > 0)
    {
        return;
    }

    const root = document.documentElement;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.setProperty('--onyks-dialog-scrollbar', `${scrollbar}px`);
    root.style.overflow = 'hidden';

    if (scrollbar > 0)
    {
        root.style.paddingRight = `${scrollbar}px`;
    }
}

function unlockScroll()
{
    if (scrollLocks === 0 || --scrollLocks > 0)
    {
        return;
    }

    const root = document.documentElement;
    root.style.overflow = '';
    root.style.paddingRight = '';
    root.style.removeProperty('--onyks-dialog-scrollbar');
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function animateBackdrop(dialog: HTMLDialogElement, from: number, to: number, options: KeyframeAnimationOptions)
{
    try
    {
        dialog.animate([{ opacity: from }, { opacity: to }], { ...options, pseudoElement: '::backdrop' });
    }
    catch
    {
        // not supported: the backdrop just appears / disappears
    }
}

@customElement('onyks-dialog')
export class OnyksDialog extends LitElement
{
    @property({ type: Boolean, reflect: true })
    open = false;

    @property({ type: String, reflect: true })
    heading = '';

    @property({ type: String, reflect: true })
    size: OnyksDialogSize = 'm';

    @property({ converter: { fromAttribute: (value: string | null) => value !== 'false' } })
    closable = true;

    @property({ type: Boolean, reflect: true })
    persistent = false;

    @property({ type: Boolean, reflect: true, attribute: 'no-scroll-lock' })
    noScrollLock = false;

    @property({ type: String, attribute: 'close-label' })
    closeLabel = 'Close';

    @state() private _hasHeader = false;
    @state() private _hasFooter = false;
    @state() private _scrollTop = true;

    @query('dialog') private _dialog!: HTMLDialogElement;
    @query('.content') private _content!: HTMLElement;
    @query('.panel') private _panel!: HTMLElement;

    private _closeDetail: OnyksDialogCloseDetail = { reason: 'method', returnValue: '' };
    private _locked = false;
    private _animation?: Animation;
    private _resizeObserver = new ResizeObserver(() => this._updateScrollShadows());

    show()
    {
        this.open = true;
    }

    close(returnValue = '')
    {
        this._closeDetail = { reason: 'method', returnValue };
        this.open = false;
    }

    requestClose(reason: OnyksDialogCloseReason = 'method', returnValue = '')
    {
        if (!this.open)
        {
            return;
        }

        if (this.persistent && (reason === 'escape' || reason === 'backdrop'))
        {
            this._shake();
            return;
        }

        const allowed = this.dispatchEvent(new CustomEvent<OnyksDialogCloseDetail>('request-close', {
            detail: { reason, returnValue },
            bubbles: true,
            composed: true,
            cancelable: true
        }));

        if (!allowed)
        {
            this._shake();
            return;
        }

        this._closeDetail = { reason, returnValue };
        this.open = false;
    }

    connectedCallback()
    {
        super.connectedCallback();
        this.addEventListener('click', this._handleHostClick);
    }

    disconnectedCallback()
    {
        super.disconnectedCallback();
        this.removeEventListener('click', this._handleHostClick);
        this._resizeObserver.disconnect();
        this._unlock();
    }

    protected firstUpdated()
    {
        this._resizeObserver.observe(this._content);
    }

    protected updated(changed: PropertyValues<this>)
    {
        if (changed.has('open'))
        {
            if (this.open && !this._dialog.open)
            {
                this._show();
            }
            else if (!this.open && this._dialog.open)
            {
                this._hide();
            }
        }
    }

    private _emit(name: string, detail?: object)
    {
        this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
    }

    private _lock()
    {
        if (!this._locked && !this.noScrollLock)
        {
            lockScroll();
            this._locked = true;
        }
    }

    private _unlock()
    {
        if (this._locked)
        {
            unlockScroll();
            this._locked = false;
        }
    }

    private async _show()
    {
        this._animation?.cancel();
        this._closeDetail = { reason: 'method', returnValue: '' };

        this._dialog.showModal();
        this._lock();
        this._emit('open');

        const autofocus = this.querySelector<HTMLElement>('[autofocus]');
        (autofocus ?? this._panel).focus();

        this._updateScrollShadows();

        if (!reducedMotion())
        {
            animateBackdrop(this._dialog, 0, 1, { duration: 200, easing: 'ease-out' });
            this._animation = this._dialog.animate(
                [{ opacity: 0, transform: 'translateY(8px) scale(0.97)' }, { opacity: 1, transform: 'none' }],
                { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
            );

            try
            {
                await this._animation.finished;
            }
            catch
            {
                return;
            }
        }

        this._emit('after-open');
    }

    private async _hide()
    {
        this._animation?.cancel();
        this._emit('close', { ...this._closeDetail });

        if (!reducedMotion())
        {
            animateBackdrop(this._dialog, 1, 0, { duration: 150, easing: 'ease-in', fill: 'forwards' });
            this._animation = this._dialog.animate(
                [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.97)' }],
                { duration: 150, easing: 'ease-in', fill: 'forwards' }
            );

            try
            {
                await this._animation.finished;
            }
            catch
            {
                return;
            }

            this._animation.cancel();
        }

        this._dialog.close();
        this._unlock();
        this._emit('after-close');
    }

    private _shake()
    {
        if (reducedMotion())
        {
            return;
        }

        this._dialog.animate(
            [
                { transform: 'translateX(0)' },
                { transform: 'translateX(-6px)' },
                { transform: 'translateX(6px)' },
                { transform: 'translateX(-4px)' },
                { transform: 'translateX(4px)' },
                { transform: 'translateX(0)' }
            ],
            { duration: 350, easing: 'ease-in-out' }
        );
    }

    private _handleKeydown(e: KeyboardEvent)
    {
        if (e.key === 'Escape' && !e.defaultPrevented)
        {
            e.preventDefault();
            e.stopPropagation();
            this.requestClose('escape');
        }
    }

    private _handleCancel(e: Event)
    {
        if (e.target !== this._dialog)
        {
            return;
        }

        e.preventDefault();
        this.requestClose('escape');
    }

    // a nested onyks-dialog's `close` passes through this <dialog> too
    private _handleNativeClose(e: Event)
    {
        if (e.target === this._dialog && this.open)
        {
            this._closeDetail = { reason: 'escape', returnValue: '' };
            this.open = false;
            this._unlock();
        }
    }

    private _handleDialogClick(e: MouseEvent)
    {
        if (e.target !== this._dialog)
        {
            return;
        }

        const rect = this._dialog.getBoundingClientRect();
        const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;

        if (!inside)
        {
            this.requestClose('backdrop');
        }
    }

    private _handleHostClick = (e: MouseEvent) =>
    {
        const trigger = e.composedPath().find((el): el is HTMLElement => el instanceof HTMLElement && el.hasAttribute('dialog-close'));

        if (trigger && this.contains(trigger) && !trigger.hasAttribute('disabled'))
        {
            this.requestClose('button', trigger.getAttribute('value') ?? '');
        }
    };

    private _handleSlotChange(e: Event)
    {
        const slot = e.target as HTMLSlotElement;
        const filled = slot.assignedNodes({ flatten: true }).some((n) => n.nodeType === Node.ELEMENT_NODE || (n.textContent ?? '').trim() !== '');

        if (slot.name === 'header') this._hasHeader = filled;
        if (slot.name === 'footer') this._hasFooter = filled;
    }

    private _updateScrollShadows = () =>
    {
        const el = this._content;

        if (!el)
        {
            return;
        }

        this._scrollTop = el.scrollTop <= 0;
    };

    render()
    {
        const showHeader = this._hasHeader || this.heading || this.closable;

        return html`
            <dialog
                part="dialog"
                aria-labelledby=${this.heading || this._hasHeader ? 'title' : nothing}
                aria-describedby="content"
                @keydown=${this._handleKeydown}
                @cancel=${this._handleCancel}
                @close=${this._handleNativeClose}
                @click=${this._handleDialogClick}
            >
                <div class="panel" tabindex="-1">
                    <header part="header" class=${classMap({ header: true, hidden: !showHeader, divided: !this._scrollTop })}>
                        <h2 id="title" part="title" class="title">
                            <slot name="header" @slotchange=${this._handleSlotChange}>${this.heading}</slot>
                        </h2>
                        ${this.closable
                            ? html`
                                <button part="close-button" class="close" type="button" aria-label=${this.closeLabel} @click=${() => this.requestClose('close-button')}>
                                    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                                </button>
                            `
                            : nothing}
                    </header>

                    <div id="content" part="content" class="content onyks-scrollbar" @scroll=${this._updateScrollShadows}>
                        <slot @slotchange=${this._updateScrollShadows}></slot>
                    </div>

                    <footer part="footer" class=${classMap({ footer: true, hidden: !this._hasFooter })}>
                        <slot name="footer" @slotchange=${this._handleSlotChange}></slot>
                    </footer>
                </div>
            </dialog>
        `;
    }

    static styles = [css`
        :host
        {
            --onyks-dialog-width: 560px;
            --onyks-dialog-margin: 24px;
            display: contents;
            font-family: var(--onyks-font);
        }

        :host([size="s"]) { --onyks-dialog-width: 400px; }
        :host([size="m"]) { --onyks-dialog-width: 560px; }
        :host([size="l"]) { --onyks-dialog-width: 720px; }
        :host([size="xl"]) { --onyks-dialog-width: 960px; }

        dialog
        {
            box-sizing: border-box;
            width: min(var(--onyks-dialog-width), 100vw - 2 * var(--onyks-dialog-margin));
            max-width: none;
            max-height: calc(100dvh - 2 * var(--onyks-dialog-margin));
            margin: auto;
            padding: 0;
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-lg, 12px);
            background: var(--onyks-surface-1);
            color: var(--onyks-on-surface-1);
            box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35), 0 2px 8px rgba(0, 0, 0, 0.2);
            overflow: hidden;
            font: inherit;
        }

        dialog:not([open])
        {
            display: none;
        }

        dialog::backdrop
        {
            background: rgba(0, 0, 0, 0.5);
            backdrop-filter: blur(3px);
        }

        :host([size="full"]) dialog
        {
            width: 100vw;
            height: 100dvh;
            max-height: none;
            border: none;
            border-radius: 0;
        }

        .panel
        {
            outline: none;
            display: flex;
            flex-direction: column;
            max-height: inherit;
            height: 100%;
        }

        :host([size="full"]) .panel
        {
            max-height: 100dvh;
        }

        .header
        {
            display: flex;
            align-items: flex-start;
            gap: var(--onyks-spacing-md);
            padding: 20px 24px 12px;
            border-bottom: 1px solid transparent;
            transition: border-color 0.15s ease;
        }

        .header.divided
        {
            border-bottom-color: var(--onyks-surface-1-border);
        }

        .title
        {
            flex: 1;
            margin: 0;
            font-size: var(--onyks-size-lg, 20px);
            font-weight: 600;
            line-height: 1.3;
            min-width: 0;
            overflow-wrap: anywhere;
        }

        .close
        {
            flex: 0 0 auto;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            margin: -4px -8px 0 0;
            padding: 0;
            border: none;
            border-radius: var(--onyks-radius-md, 8px);
            background: transparent;
            color: inherit;
            opacity: 0.7;
            cursor: pointer;
            transition: background-color 0.15s ease, opacity 0.15s ease;
        }

        .close svg
        {
            width: 16px;
            height: 16px;
            fill: none;
            stroke: currentColor;
            stroke-width: 1.5;
            stroke-linecap: round;
        }

        .close:hover
        {
            opacity: 1;
            background: var(--onyks-surface-1-hover);
        }

        .close:focus-visible
        {
            opacity: 1;
            outline: 2px solid var(--onyks-info);
            outline-offset: 2px;
        }

        .content
        {
            flex: 1 1 auto;
            min-height: 0;
            overflow-y: auto;
            overscroll-behavior: contain;
            padding: 8px 24px 24px;
            font-size: var(--onyks-size-md, 16px);
            line-height: 1.55;
        }

        .header.hidden + .content
        {
            padding-top: 24px;
        }

        .content ::slotted(:first-child)
        {
            margin-top: 0;
        }

        .content ::slotted(:last-child)
        {
            margin-bottom: 0;
        }

        .footer
        {
            display: flex;
            flex-wrap: wrap;
            justify-content: flex-end;
            align-items: center;
            gap: var(--onyks-spacing-sm, 8px);
            padding: 16px 24px;
            background: var(--onyks-surface-2);
            border-top: 1px solid var(--onyks-surface-1-border);
        }

        .hidden
        {
            display: none;
        }

        @media (max-width: 480px)
        {
            .footer
            {
                flex-direction: column-reverse;
                align-items: stretch;
            }

            .footer ::slotted(*)
            {
                width: 100%;
            }
        }
    `, OnyksStyles.scroll('.onyks-scrollbar')];
}
