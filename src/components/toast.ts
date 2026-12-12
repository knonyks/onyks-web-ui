import { LitElement, css, html, nothing, render, type PropertyValues, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import type { OnyksAlertType, OnyksAlertVariant } from './alert';
import './alert';

export type OnyksToastType = OnyksAlertType;
export type OnyksToastPosition = 'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';

export interface OnyksToastOptions
{
    type?: OnyksToastType;
    variant?: OnyksAlertVariant;
    heading?: string;
    duration?: number;
    closable?: boolean;
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

@customElement('onyks-toast')
export class OnyksToast extends LitElement
{
    @property({ type: String, reflect: true })
    type: OnyksToastType = 'info';

    @property({ type: String, reflect: true })
    variant: OnyksAlertVariant = 'soft';

    @property({ type: String, reflect: true })
    heading = '';

    @property({ attribute: false })
    message: string | TemplateResult = '';

    @property({ type: Number, reflect: true })
    duration = 5000;

    @property({ type: Boolean, reflect: true })
    closable = false;

    @property({ type: String, reflect: true, attribute: 'close-label' })
    closeLabel = 'Close';

    private _timer?: ReturnType<typeof setTimeout>;
    private _remaining = 0;
    private _startedAt = 0;
    private _paused = false;
    private _closing = false;

    constructor()
    {
        super();
        this.addEventListener('mouseenter', this._pause);
        this.addEventListener('mouseleave', this._resume);
        this.addEventListener('focusin', this._pause);
        this.addEventListener('focusout', this._resume);
    }

    connectedCallback()
    {
        super.connectedCallback();
        this._remaining = this.duration;
        this._start();
    }

    disconnectedCallback()
    {
        super.disconnectedCallback();
        clearTimeout(this._timer);
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('duration') && changed.get('duration') !== undefined)
        {
            this._remaining = this.duration;
            this._start();
        }
    }

    close()
    {
        if (this._closing)
        {
            return;
        }

        this._closing = true;
        clearTimeout(this._timer);
        this.setAttribute('closing', '');

        if (reducedMotion())
        {
            this._finish();
            return;
        }

        this.addEventListener('animationend', (e) =>
        {
            if (e.target === this)
            {
                this._finish();
            }
        }, { once: true });
    }

    private _finish()
    {
        this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
        this.remove();
    }

    private _start()
    {
        clearTimeout(this._timer);

        if (this.duration > 0 && !this._paused && this.isConnected)
        {
            this._startedAt = Date.now();
            this._timer = setTimeout(() => this.close(), this._remaining);
        }
    }

    private _pause = () =>
    {
        if (this._paused || this.duration <= 0)
        {
            return;
        }

        this._paused = true;
        clearTimeout(this._timer);
        this._remaining = Math.max(this._remaining - (Date.now() - this._startedAt), 1000);
    };

    private _resume = (e: Event) =>
    {
        if (e.type === 'focusout' && this.contains((e as FocusEvent).relatedTarget as Node))
        {
            return;
        }

        if (this._paused && !this.matches(':hover') && !this.matches(':focus-within'))
        {
            this._paused = false;
            this._start();
        }
    };

    private _onAlertClose(e: Event)
    {
        e.preventDefault();
        e.stopPropagation();
        this.close();
    }

    render()
    {
        return html`
            <onyks-alert
                part="alert"
                role="none"
                type=${this.type}
                variant=${this.variant}
                heading=${this.heading || nothing}
                ?closable=${this.closable}
                close-label=${this.closeLabel}
                @close=${this._onAlertClose}
            >
                ${this.message}<slot></slot>
                <slot name="actions" slot="actions"></slot>
            </onyks-alert>
        `;
    }

    static styles = css`
        :host
        {
            display: block;
            pointer-events: auto;
            border-radius: var(--onyks-radius-md);
            background: var(--onyks-surface-1);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
            animation: onyks-toast-in 0.25s ease both;
        }

        :host([closing])
        {
            animation: onyks-toast-out 0.2s ease both;
        }

        :host([hidden])
        {
            display: none;
        }

        @keyframes onyks-toast-in
        {
            from { opacity: 0; transform: translateY(12px) scale(0.98); }
        }

        @keyframes onyks-toast-out
        {
            to { opacity: 0; transform: scale(0.96); }
        }

        @media (prefers-reduced-motion: reduce)
        {
            :host,
            :host([closing])
            {
                animation: none;
            }
        }
    `;
}

@customElement('onyks-toast-container')
export class OnyksToastContainer extends LitElement
{
    @property({ type: String, reflect: true })
    position: OnyksToastPosition = 'bottom-end';

    @property({ type: Number, reflect: true })
    max = 5;

    @property({ type: String, reflect: true })
    gap = 'm';

    @property({ type: String, reflect: true })
    label = 'Notifications';

    static get default(): OnyksToastContainer
    {
        let container = document.querySelector('onyks-toast-container');

        if (!container)
        {
            container = document.createElement('onyks-toast-container');
            document.body.append(container);
        }

        return container;
    }

    static show(message: string | TemplateResult, options: OnyksToastOptions = {})
    {
        return this.default.show(message, options);
    }

    static info(message: string | TemplateResult, options: OnyksToastOptions = {})
    {
        return this.show(message, { ...options, type: 'info' });
    }

    static success(message: string | TemplateResult, options: OnyksToastOptions = {})
    {
        return this.show(message, { ...options, type: 'success' });
    }

    static warning(message: string | TemplateResult, options: OnyksToastOptions = {})
    {
        return this.show(message, { ...options, type: 'warning' });
    }

    static error(message: string | TemplateResult, options: OnyksToastOptions = {})
    {
        return this.show(message, { ...options, type: 'error' });
    }

    constructor()
    {
        super();
        this.addEventListener('close', this._onClose);
    }

    connectedCallback()
    {
        super.connectedCallback();
        this.setAttribute('role', 'region');
        this.setAttribute('aria-live', 'polite');
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('label'))
        {
            this.setAttribute('aria-label', this.label);
        }
    }

    show(message: string | TemplateResult, options: OnyksToastOptions = {})
    {
        const toast = document.createElement('onyks-toast');
        toast.type = options.type ?? 'info';
        toast.variant = options.variant ?? 'soft';
        toast.heading = options.heading ?? '';
        toast.duration = options.duration ?? 5000;
        toast.closable = options.closable ?? true;

        if (typeof message === 'string')
        {
            toast.textContent = message;
        }
        else
        {
            render(message, toast);
        }

        this.append(toast);

        const toasts = this.toasts.filter((t) => !t.hasAttribute('closing'));

        for (const old of toasts.slice(0, Math.max(toasts.length - this.max, 0)))
        {
            old.close();
        }

        return toast;
    }

    get toasts()
    {
        return Array.from(this.querySelectorAll(':scope > onyks-toast')) as OnyksToast[];
    }

    clear()
    {
        this.toasts.forEach((toast) => toast.close());
    }

    private _onClose = (e: Event) =>
    {
        const closed = e.target as Element;

        if (closed.parentElement !== this || reducedMotion())
        {
            return;
        }

        const others = this.toasts.filter((toast) => toast !== closed);
        const before = new Map(others.map((toast) => [toast, toast.getBoundingClientRect().top]));

        queueMicrotask(() =>
        {
            for (const toast of others)
            {
                const offset = before.get(toast)! - toast.getBoundingClientRect().top;

                if (offset)
                {
                    toast.animate([{ transform: `translateY(${offset}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
                }
            }
        });
    };

    render()
    {
        return html`<slot></slot>`;
    }

    static styles = [css`
        :host
        {
            position: fixed;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            box-sizing: border-box;
            width: var(--onyks-toast-width, 380px);
            max-width: 100vw;
            padding: var(--onyks-spacing-lg);
            pointer-events: none;
        }

        :host([hidden])
        {
            display: none;
        }

        :host([position^="top"]) { top: 0; }
        :host([position^="bottom"]) { bottom: 0; justify-content: flex-end; }
        :host([position$="start"]) { left: 0; }
        :host([position$="end"]) { right: 0; }

        :host([position$="center"])
        {
            left: 50%;
            transform: translateX(-50%);
        }
    `, OnyksStyles.gap()];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-toast': OnyksToast;
        'onyks-toast-container': OnyksToastContainer;
    }
}
