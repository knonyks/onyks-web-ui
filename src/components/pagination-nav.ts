import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { OnyksStyles } from '../utils/styles';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

export type OnyksPaginationVariant = 'default' | 'ghost';

export interface OnyksPaginationLabels
{
    first: string;
    previous: string;
    next: string;
    last: string;
    page: (page: number) => string;
    status: (page: number, total: number) => string;
}

export interface OnyksPaginationChangeDetail
{
    page: number;
    previous: number;
}

const ICONS = {
    first: 'F27F',    // chevron-double-left
    previous: 'F284', // chevron-left
    next: 'F285',     // chevron-right
    last: 'F280'      // chevron-double-right
};

const DEFAULT_LABELS: OnyksPaginationLabels = {
    first: 'First page',
    previous: 'Previous page',
    next: 'Next page',
    last: 'Last page',
    page: (page) => `Page ${page}`,
    status: (page, total) => `${page} / ${total}`
};

type Item = number | 'gap-start' | 'gap-end';

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

// Always the same number of items, so the buttons do not jump around while paging
export function paginationItems(page: number, total: number, siblings: number, boundaries: number): Item[]
{
    const start = range(1, Math.min(boundaries, total));
    const end = range(Math.max(total - boundaries + 1, boundaries + 1), total);

    const from = Math.max(Math.min(page - siblings, total - boundaries - siblings * 2 - 1), boundaries + 2);
    const to = Math.min(Math.max(page + siblings, boundaries + siblings * 2 + 2), end.length ? end[0] - 2 : total - 1);

    const items: (Item | null)[] = [
        ...start,
        from > boundaries + 2 ? 'gap-start' : boundaries + 1 < total - boundaries ? boundaries + 1 : null,
        ...range(from, to),
        to < total - boundaries - 1 ? 'gap-end' : total - boundaries > boundaries ? total - boundaries : null,
        ...end
    ];

    return items.filter((item): item is Item => item !== null);
}

@customElement('onyks-pagination-nav')
export class OnyksPaginationNav extends LitElement
{
    @property({ type: Number, reflect: true })
    page = 1;

    @property({ type: Number, reflect: true })
    total = 1;

    @property({ type: Number, reflect: true })
    siblings = 1;

    @property({ type: Number, reflect: true })
    boundaries = 1;

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    variant: OnyksPaginationVariant = 'default';

    @property({ type: Boolean, reflect: true })
    compact = false;

    @property({ type: Boolean, reflect: true, attribute: 'no-first-last' })
    noFirstLast = false;

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: String })
    label = 'Pagination';

    @property({ attribute: false })
    labels: OnyksPaginationLabels = DEFAULT_LABELS;

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('total') || changed.has('page'))
        {
            this.total = Math.max(0, Math.floor(Number(this.total) || 0));
            this.page = Math.min(Math.max(1, Math.floor(Number(this.page) || 1)), Math.max(1, this.total));
        }
    }

    goTo(page: number)
    {
        const next = Math.min(Math.max(1, page), Math.max(1, this.total));

        if (this.disabled || next === this.page || !this.total)
        {
            return false;
        }

        const allowed = this.dispatchEvent(new CustomEvent<OnyksPaginationChangeDetail>('change', {
            detail: { page: next, previous: this.page },
            bubbles: true,
            composed: true,
            cancelable: true
        }));

        if (allowed)
        {
            const hadFocus = this.matches(':focus-within');
            this.page = next;

            // the clicked button may be gone after re-rendering; keep the focus inside
            this.updateComplete.then(() =>
            {
                if (hadFocus && !this.shadowRoot!.activeElement)
                {
                    this.shadowRoot!.querySelector<HTMLElement>('[aria-current="page"], .btn:not(:disabled)')?.focus();
                }
            });
        }

        return allowed;
    }

    private _arrow(kind: keyof typeof ICONS, target: number, disabled: boolean)
    {
        return html`
            <li>
                <button
                    class="btn arrow ${kind}"
                    part="button ${kind}"
                    type="button"
                    aria-label=${this.labels[kind]}
                    title=${this.labels[kind]}
                    ?disabled=${disabled || this.disabled}
                    @click=${() => this.goTo(target)}
                >
                    <span class="onyks-icon" aria-hidden="true">${OnyksIcons.char(ICONS[kind])}</span>
                </button>
            </li>
        `;
    }

    private _item(item: Item)
    {
        if (typeof item !== 'number')
        {
            return html`<li class="gap" part="gap" aria-hidden="true">…</li>`;
        }

        const current = item === this.page;

        return html`
            <li>
                <button
                    class="btn page ${current ? 'current' : ''}"
                    part=${current ? 'button page current' : 'button page'}
                    type="button"
                    aria-label=${this.labels.page(item)}
                    aria-current=${current ? 'page' : nothing}
                    ?disabled=${this.disabled}
                    @click=${() => this.goTo(item)}
                >${item}</button>
            </li>
        `;
    }

    render()
    {
        const atStart = this.page <= 1;
        const atEnd = this.page >= this.total;
        const siblings = Math.max(0, Number(this.siblings) || 0);
        const boundaries = Math.max(0, Number(this.boundaries) || 0);

        return html`
            <nav part="base" aria-label=${this.label}>
                <ul>
                    ${this.noFirstLast ? nothing : this._arrow('first', 1, atStart)}
                    ${this._arrow('previous', this.page - 1, atStart)}
                    ${this.compact
                        ? html`<li class="status" part="status" aria-current="page">${this.labels.status(this.page, this.total)}</li>`
                        : paginationItems(this.page, this.total, siblings, boundaries).map((item) => this._item(item))}
                    ${this._arrow('next', this.page + 1, atEnd)}
                    ${this.noFirstLast ? nothing : this._arrow('last', this.total, atEnd)}
                </ul>
            </nav>
        `;
    }

    static styles = [OnyksIcons.style, css`
        :host
        {
            display: block;
            font-family: var(--onyks-font);
            color: var(--onyks-on-surface);
        }

        ul
        {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.25em;
            margin: 0;
            padding: 0;
            list-style: none;
        }

        .btn
        {
            box-sizing: border-box;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 2.25em;
            height: 2.25em;
            padding: 0 0.5em;
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-md, 6px);
            background: var(--onyks-surface-1);
            color: inherit;
            font: inherit;
            font-variant-numeric: tabular-nums;
            line-height: 1;
            cursor: pointer;
            transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
        }

        .btn:hover:not(:disabled, .current)
        {
            background: var(--onyks-surface-1-hover);
        }

        .btn:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: 2px;
        }

        .btn.current
        {
            border-color: var(--onyks-accent);
            background: var(--onyks-accent);
            color: var(--onyks-on-accent);
            font-weight: 600;
            cursor: default;
        }

        .btn:disabled
        {
            opacity: 0.45;
            cursor: not-allowed;
        }

        :host([variant="ghost"]) .btn:not(.current)
        {
            border-color: transparent;
            background: transparent;
        }

        :host([variant="ghost"]) .btn:hover:not(:disabled, .current)
        {
            background: var(--onyks-surface-1-hover);
        }

        .gap
        {
            min-width: 1.5em;
            text-align: center;
            opacity: 0.6;
            user-select: none;
        }

        .status
        {
            padding: 0 0.5em;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
        }

        @media (prefers-reduced-motion: reduce)
        {
            .btn
            {
                transition: none;
            }
        }
    `, OnyksStyles.size()];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-pagination-nav': OnyksPaginationNav
    }
}
