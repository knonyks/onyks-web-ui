import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import { live } from 'lit/directives/live.js';
import { OnyksIcons } from '../utils/icons';
import { OnyksStyles } from '../utils/styles';
import type { OnyksSize } from '../utils/schemas';
import './checkbox';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type TableRow = Record<string, any>;
export type TableAlign = 'start' | 'center' | 'end';
export type TableSortDirection = 'asc' | 'desc';

export interface TableColumn
{
    key: string;
    label?: string;
    hidden?: boolean;
    details?: boolean;
    sortable?: boolean;
    align?: TableAlign;
    width?: string;
    render?: (value: unknown, row: TableRow, index: number) => unknown;
}

export type ExpandedTemplate = (row: TableRow, index: number) => unknown;

const compare = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' }).compare;

function compareValues(a: unknown, b: unknown)
{
    if (a === b)
    {
        return 0;
    }

    if (a === null || a === undefined || a === '')
    {
        return 1;
    }

    if (b === null || b === undefined || b === '')
    {
        return -1;
    }

    if (typeof a === 'number' && typeof b === 'number')
    {
        return a - b;
    }

    if (a instanceof Date && b instanceof Date)
    {
        return a.getTime() - b.getTime();
    }

    return compare(String(a), String(b));
}

@customElement('onyks-table')
export class OnyksTable extends LitElement
{
    @property({ attribute: false })
    data: TableRow[] = [];

    @property({ attribute: false })
    columns: TableColumn[] = [];

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, attribute: 'max-height' })
    maxHeight = '';

    @property({ type: Boolean, reflect: true })
    striped = false;

    @property({ type: String, attribute: 'empty-text' })
    emptyText = 'No data';

    @property({ type: String, reflect: true, attribute: 'sort-key' })
    sortKey = '';

    @property({ type: String, reflect: true, attribute: 'sort-direction' })
    sortDirection: TableSortDirection = 'asc';

    @property({ type: Boolean, reflect: true })
    expandable = false;

    @property({ type: Boolean, attribute: 'row-expanded' })
    rowExpanded = false;

    @property({ attribute: false })
    expandedTemplate?: ExpandedTemplate;

    @property({ attribute: false })
    canExpand: (row: TableRow, index: number) => boolean = () => true;

    @property({ type: String, attribute: 'row-key' })
    rowKey = 'id';

    @property({ type: Number, attribute: 'scroll-threshold' })
    scrollThreshold = 0;

    @state()
    private _clickedRows = new Map<unknown, boolean>();

    @state()
    private _htmlModeColumns = '';

    private _scrolledToEnd = false;

    connectedCallback()
    {
        super.connectedCallback();
        this.setAttribute('role', 'table');
    }

    getSelectedRows(selectionKey = 'selected'): TableRow[]
    {
        return this._rows.filter((row) => row[selectionKey] === true);
    }

    setColumnVisibility(key: string, hidden: boolean)
    {
        this.columns = this._resolveColumns().map((col) => (col.key === key ? { ...col, hidden } : col));
    }

    isRowExpanded(index: number): boolean
    {
        const row = this._rows[index];

        if (!this._canRowExpand(row, index))
        {
            return false;
        }

        const key = this._rowId(row, index);
        return this._clickedRows.has(key) ? this._clickedRows.get(key)! : this.rowExpanded;
    }

    toggleRow(index: number, expanded?: boolean)
    {
        const row = this._rows[index];

        if (!this._canRowExpand(row, index))
        {
            return;
        }

        const next = expanded ?? !this.isRowExpanded(index);

        if (next !== this.isRowExpanded(index))
        {
            this._rememberRow(index, next);
        }
    }

    expandAll()
    {
        this._clickedRows = new Map();
        this.rowExpanded = true;
    }

    collapseAll()
    {
        this._clickedRows = new Map();
        this.rowExpanded = false;
    }

    // sorts by a column like a click on its header (without sending `sort`); an empty key restores the data order
    sort(key: string, direction: TableSortDirection = 'asc')
    {
        this.sortKey = key;
        this.sortDirection = direction;
    }

    refresh()
    {
        this._measureHtmlColumns();
        this.requestUpdate();
    }

    renderDefaultDetails(row: TableRow)
    {
        const detailColumns = this._resolveColumns().filter((col) => col.details !== false && !this._isCheckboxColumn(col.key));

        return html`
            <dl class="details-list">
                ${detailColumns.map((col) =>
                {
                    const value = row[col.key];
                    const isEmpty = value === null || value === undefined || value === '';
                    return html`<dt>${col.label || col.key}</dt><dd>${isEmpty ? '—' : value}</dd>`;
                })}
            </dl>
        `;
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('rowExpanded'))
        {
            this._clickedRows = new Map();
        }
    }

    render()
    {
        const isHtmlMode = this._resolveColumns().length === 0 && this.childElementCount > 0;

        return html`
            <div
                class="scroll"
                part="scroll"
                style=${this.maxHeight ? `max-height: ${this.maxHeight};` : nothing}
                @scroll=${this._onScroll}
            >
                ${isHtmlMode ? this._renderHtmlMode() : this._renderJsMode()}
            </div>
        `;
    }

    private _renderHtmlMode()
    {
        return html`
            <div class="grid" style="grid-template-columns: ${this._htmlModeColumns || 'auto'};">
                <slot @slotchange=${this._measureHtmlColumns}></slot>
            </div>
        `;
    }

    private _renderJsMode()
    {
        const columns = this._resolveColumns().filter((col) => !col.hidden);
        const widths = [
            ...(this.expandable ? ['max-content'] : []),
            ...columns.map((col) => col.width ?? (this._isCheckboxColumn(col.key) ? 'max-content' : 'auto'))
        ].join(' ');
        const rows = this._sortedRows();

        return html`
            <div class="grid" style="grid-template-columns: ${widths || 'auto'};" @row-toggle=${this._onRowToggle}>
                ${this._renderHeaderRow(columns)}
                ${rows.length
                    ? repeat(rows, ({ row, index }) => this._rowId(row, index), ({ row, index }) => this._renderDataRow(row, index, columns))
                    : html`
                        <onyks-row class="empty" part="empty">
                            <onyks-col style="grid-column: 1 / -1;" align="center">${this.emptyText}</onyks-col>
                        </onyks-row>
                    `}
            </div>
        `;
    }

    private _sortedRows()
    {
        const rows = this._rows.map((row, index) => ({ row, index }));
        const column = this._resolveColumns().find((col) => col.key === this.sortKey);

        if (!column)
        {
            return rows;
        }

        const sign = this.sortDirection === 'desc' ? -1 : 1;
        return rows.sort((a, b) => sign * compareValues(a.row[column.key], b.row[column.key]) || a.index - b.index);
    }

    private _renderHeaderRow(columns: TableColumn[])
    {
        return html`
            <onyks-row header part="header-row">
                ${this.expandable ? html`<onyks-col header expander size=${this.size}></onyks-col>` : nothing}
                ${columns.map((col) =>
                {
                    if (this._isCheckboxColumn(col.key))
                    {
                        const checkedCount = this._rows.filter((row) => row[col.key] === true).length;

                        return html`
                            <onyks-col
                                header
                                checkbox
                                size=${this.size}
                                label=${col.label || 'Select all rows'}
                                .checked=${live(this._rows.length > 0 && checkedCount === this._rows.length)}
                                .indeterminate=${live(checkedCount > 0 && checkedCount < this._rows.length)}
                                @checkbox-change=${(e: CustomEvent) => this._setColumnValue(col.key, e.detail.checked)}
                            ></onyks-col>
                        `;
                    }

                    const label = col.label ?? col.key;

                    if (!col.sortable)
                    {
                        return html`<onyks-col header size=${this.size} align=${col.align ?? nothing}>${label}</onyks-col>`;
                    }

                    const sorted = this.sortKey === col.key;
                    const ariaSort = sorted ? (this.sortDirection === 'asc' ? 'ascending' : 'descending') : 'none';
                    const icon = sorted ? (this.sortDirection === 'asc' ? 'F148' : 'F128') : 'F127';

                    return html`
                        <onyks-col header size=${this.size} align=${col.align ?? nothing} aria-sort=${ariaSort}>
                            <button class="sort ${sorted ? 'sorted' : ''}" type="button" @click=${() => this._onSortClick(col.key)}>
                                ${label}
                                <span class="sort-icon onyks-icon" aria-hidden="true">${OnyksIcons.char(icon)}</span>
                            </button>
                        </onyks-col>
                    `;
                })}
            </onyks-row>
        `;
    }

    private _renderDataRow(row: TableRow, index: number, columns: TableColumn[])
    {
        const expanded = this.isRowExpanded(index);
        const span = columns.length + (this.expandable ? 1 : 0);

        return html`
            <onyks-row data-index=${index} .expanded=${live(expanded)} part="row">
                ${this.expandable
                    ? this._canRowExpand(row, index)
                        ? html`<onyks-col expander size=${this.size}></onyks-col>`
                        : html`<onyks-col size=${this.size}></onyks-col>`
                    : nothing}

                ${columns.map((col) => this._renderCell(row, index, col))}

                ${expanded
                    ? html`
                        <div slot="details" part="details" role="cell" aria-colspan=${span}>
                            ${this.expandedTemplate ? this.expandedTemplate(row, index) : this.renderDefaultDetails(row)}
                        </div>
                    `
                    : nothing}
            </onyks-row>
        `;
    }

    private _renderCell(row: TableRow, index: number, col: TableColumn)
    {
        const value = row[col.key];

        if (col.render)
        {
            return html`<onyks-col size=${this.size} align=${col.align ?? nothing} part="cell">${col.render(value, row, index)}</onyks-col>`;
        }

        if (typeof value === 'boolean')
        {
            return html`
                <onyks-col
                    checkbox
                    size=${this.size}
                    label=${`${col.label || 'Select'} row ${index + 1}`}
                    .checked=${live(value)}
                    @checkbox-change=${(e: CustomEvent) => this._setCellValue(index, col.key, e.detail.checked)}
                ></onyks-col>
            `;
        }

        return html`<onyks-col size=${this.size} align=${col.align ?? nothing} part="cell">${value ?? ''}</onyks-col>`;
    }

    private _onSortClick(key: string)
    {
        const direction: TableSortDirection = this.sortKey === key && this.sortDirection === 'asc' ? 'desc' : 'asc';
        const allowed = this.dispatchEvent(new CustomEvent('sort', { detail: { key, direction }, bubbles: true, composed: true, cancelable: true }));

        if (allowed)
        {
            this.sort(key, direction);
        }
    }

    private _onRowToggle(e: CustomEvent)
    {
        const target = e.target as HTMLElement;

        // rows written in HTML send their own event; only rows built from `data` are remembered here
        if (!target.hasAttribute('data-index'))
        {
            return;
        }

        e.stopPropagation();
        const index = Number(target.dataset.index);

        if (this._rows[index])
        {
            this._rememberRow(index, e.detail.expanded);
        }
    }

    private _rememberRow(index: number, expanded: boolean)
    {
        const row = this._rows[index];
        this._clickedRows = new Map(this._clickedRows).set(this._rowId(row, index), expanded);
        this.dispatchEvent(new CustomEvent('row-toggle', { detail: { rowIndex: index, row, expanded }, bubbles: true, composed: true }));
    }

    private _setCellValue(rowIndex: number, key: string, checked: boolean)
    {
        this.data = this._rows.map((row, i) => (i === rowIndex ? { ...row, [key]: checked } : row));
        this.dispatchEvent(new CustomEvent('checkbox-change', {
            detail: { all: false, key, checked, rowIndex, row: this.data[rowIndex] },
            bubbles: true,
            composed: true
        }));
    }

    private _setColumnValue(key: string, checked: boolean)
    {
        this.data = this._rows.map((row) => ({ ...row, [key]: checked }));
        this.dispatchEvent(new CustomEvent('checkbox-change', { detail: { all: true, key, checked }, bubbles: true, composed: true }));
    }

    private _onScroll(e: Event)
    {
        const el = e.currentTarget as HTMLElement;
        const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight <= this.scrollThreshold;

        if (atEnd && !this._scrolledToEnd)
        {
            this.dispatchEvent(new CustomEvent('scroll-end', { bubbles: true, composed: true }));
        }

        this._scrolledToEnd = atEnd;
    }

    private get _rows(): TableRow[]
    {
        return this.data ?? [];
    }

    private _resolveColumns(): TableColumn[]
    {
        if (this.columns?.length)
        {
            return this.columns;
        }

        const first = this._rows[0];
        return first ? Object.keys(first).map((key) => ({ key, label: key })) : [];
    }

    private _isCheckboxColumn(key: string): boolean
    {
        const first = this._rows[0];
        return !!first && typeof first[key] === 'boolean' && !this._resolveColumns().find((col) => col.key === key)?.render;
    }

    private _canRowExpand(row: TableRow | undefined, index: number): row is TableRow
    {
        return this.expandable && !!row && this.canExpand(row, index);
    }

    private _rowId(row: TableRow, index: number): unknown
    {
        return row?.[this.rowKey] ?? index;
    }

    private _measureHtmlColumns()
    {
        const firstRow = this.querySelector(':scope > onyks-row');
        const cells = firstRow ? Array.from(firstRow.querySelectorAll(':scope > onyks-col:not([hide])')) : [];
        this._htmlModeColumns = cells
            .map((cell) => (cell.hasAttribute('checkbox') || cell.hasAttribute('expander') ? 'max-content' : 'auto'))
            .join(' ');
    }

    static styles = [OnyksIcons.style, OnyksStyles.scroll('.scroll'), css`
        :host
        {
            --_cell-font: var(--onyks-size-md);
            --_header-font: var(--onyks-size-sm);

            display: block;
            width: 100%;
            box-sizing: border-box;
            overflow: hidden;
            background-color: var(--onyks-surface-1);
            color: var(--onyks-on-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-lg);
            font-family: var(--onyks-font);
        }

        :host([hidden])
        {
            display: none;
        }

        :host([size="s"]) { --_cell-font: var(--onyks-size-sm); --_header-font: calc(var(--onyks-size-sm) * 0.85); }
        :host([size="l"]) { --_cell-font: var(--onyks-size-lg); --_header-font: var(--onyks-size-md); }
        :host([size="xl"]) { --_cell-font: var(--onyks-size-xl); --_header-font: var(--onyks-size-lg); }

        .scroll
        {
            width: 100%;
            max-height: var(--onyks-table-max-height, none);
            overflow: auto;
        }

        .grid
        {
            display: grid;
            width: 100%;
            min-width: max-content;
        }

        .empty
        {
            color: color-mix(in srgb, currentColor 60%, transparent);
        }

        .empty:hover
        {
            background: none;
        }

        .sort
        {
            all: unset;
            display: inline-flex;
            align-items: center;
            gap: 0.4em;
            cursor: pointer;
        }

        .sort:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: 2px;
            border-radius: var(--onyks-radius-sm);
        }

        .sort-icon
        {
            opacity: 0.4;
        }

        .sort:hover .sort-icon,
        .sort.sorted .sort-icon
        {
            opacity: 1;
        }

        .details-list
        {
            display: grid;
            grid-template-columns: max-content 1fr;
            margin: 0;
        }

        .details-list dt,
        .details-list dd
        {
            margin: 0;
            padding: var(--onyks-spacing-sm) var(--onyks-spacing-lg) var(--onyks-spacing-sm) 0;
            border-bottom: 1px solid var(--onyks-surface-1-border);
        }

        .details-list dt
        {
            font-weight: 600;
            font-size: var(--_header-font);
            text-transform: uppercase;
            letter-spacing: 0.03em;
            opacity: 0.75;
        }

        .details-list dd
        {
            overflow-wrap: anywhere;
        }

        .details-list dt:last-of-type,
        .details-list dd:last-of-type
        {
            border-bottom: none;
        }

        :host([striped]) .grid > onyks-row:not([header]):nth-of-type(even)
        {
            background-color: color-mix(in srgb, var(--onyks-surface-1-hover) 55%, transparent);
        }
    `];
}

@customElement('onyks-row')
export class OnyksRow extends LitElement
{
    @property({ type: Boolean, reflect: true })
    header = false;

    @property({ type: Boolean, reflect: true })
    expanded = false;

    connectedCallback()
    {
        super.connectedCallback();
        this.setAttribute('role', 'row');
    }

    toggle(expanded = !this.expanded)
    {
        if (expanded === this.expanded)
        {
            return;
        }

        this.expanded = expanded;
        this.dispatchEvent(new CustomEvent('row-toggle', { detail: { expanded }, bubbles: true }));
    }

    protected updated(changed: PropertyValues<this>)
    {
        if (changed.has('expanded'))
        {
            this.querySelectorAll<OnyksCol>(':scope > onyks-col[expander]').forEach((col) =>
            {
                col.expanded = this.expanded;
            });
        }
    }

    render()
    {
        return html`<slot></slot><slot name="details"></slot>`;
    }

    static styles = css`
        :host
        {
            display: grid;
            grid-template-columns: subgrid;
            grid-column: 1 / -1;
            transition: background-color 0.15s ease;
        }

        :host([hidden])
        {
            display: none;
        }

        :host(:not([header]):hover)
        {
            background-color: var(--onyks-surface-1-hover);
        }

        :host([header])
        {
            position: sticky;
            top: 0;
            z-index: 10;
        }

        :host([expanded])
        {
            --_cell-border-color: transparent;
            box-shadow: inset 0 -1px 0 var(--onyks-surface-1-border);
        }

        ::slotted([slot='details'])
        {
            grid-column: 1 / -1;
            contain: inline-size;
            margin: 0 var(--onyks-spacing-xl) var(--onyks-spacing-md);
            padding: var(--onyks-spacing-sm) var(--onyks-spacing-lg);
            font-size: var(--_cell-font);
            text-align: start;
            white-space: normal;
        }

        :host(:not([expanded])) ::slotted([slot='details'])
        {
            display: none;
        }
    `;
}

@customElement('onyks-col')
export class OnyksCol extends LitElement
{
    @property({ type: Boolean, reflect: true })
    header = false;

    @property({ type: Boolean, reflect: true })
    checkbox = false;

    @property({ type: Boolean })
    checked = false;

    @property({ type: Boolean })
    indeterminate = false;

    @property({ type: String })
    label = '';

    @property({ type: Boolean, reflect: true })
    expander = false;

    @property({ type: Boolean, reflect: true })
    expanded = false;

    @property({ type: String, reflect: true })
    align: TableAlign = 'start';

    @property({ type: String, reflect: true })
    size?: OnyksSize;

    @property({ type: Boolean, reflect: true })
    hide = false;

    connectedCallback()
    {
        super.connectedCallback();

        if (this.expander)
        {
            this.expanded = !!this.closest('onyks-row')?.hasAttribute('expanded');
        }
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('header'))
        {
            this.setAttribute('role', this.header ? 'columnheader' : 'cell');
        }
    }

    render()
    {
        if (this.expander && !this.header)
        {
            return html`
                <button
                    class="expander"
                    type="button"
                    aria-expanded=${this.expanded ? 'true' : 'false'}
                    aria-label=${this.label || (this.expanded ? 'Collapse row' : 'Expand row')}
                    @click=${this._onExpanderClick}
                >
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </button>
            `;
        }

        if (this.checkbox)
        {
            return html`
                <onyks-checkbox
                    size=${this.size ?? 'm'}
                    label=${this.label || (this.header ? 'Select all rows' : 'Select row')}
                    .checked=${live(this.checked)}
                    .indeterminate=${live(this.indeterminate)}
                    @change=${this._onCheckboxChange}
                ></onyks-checkbox>
            `;
        }

        return html`<slot></slot>`;
    }

    private _onExpanderClick()
    {
        (this.closest('onyks-row') as OnyksRow | null)?.toggle();
    }

    private _onCheckboxChange(e: Event)
    {
        e.stopPropagation();
        this.checked = Boolean((e.target as { checked?: boolean }).checked);
        this.indeterminate = false;
        this.dispatchEvent(new CustomEvent('checkbox-change', { detail: { checked: this.checked }, bubbles: true }));
    }

    static styles = css`
        :host
        {
            display: flex;
            align-items: center;
            justify-content: flex-start;
            gap: var(--onyks-spacing-sm);
            padding: var(--onyks-spacing-md) var(--onyks-spacing-lg);
            border-bottom: 1px solid var(--_cell-border-color, var(--onyks-surface-1-border));
            color: var(--onyks-on-surface-1);
            font-size: var(--_cell-font, var(--onyks-size-md));
            white-space: nowrap;
        }

        :host([align="start"]) { justify-content: flex-start; text-align: start; }
        :host([align="center"]) { justify-content: center; text-align: center; }
        :host([align="end"]) { justify-content: flex-end; text-align: end; }
        :host([checkbox]), :host([expander]) { justify-content: center; }

        :host([hide])
        {
            display: none !important;
        }

        :host(:first-of-type) { padding-left: var(--onyks-spacing-xl); }
        :host(:last-of-type) { padding-right: var(--onyks-spacing-xl); }

        :host([checkbox]),
        :host([expander])
        {
            padding-left: var(--onyks-spacing-xl);
            padding-right: var(--onyks-spacing-md);
        }

        :host([size="s"]) { font-size: var(--onyks-size-sm); }
        :host([size="m"]) { font-size: var(--onyks-size-md); }
        :host([size="l"]) { font-size: var(--onyks-size-lg); }
        :host([size="xl"]) { font-size: var(--onyks-size-xl); }

        :host([header])
        {
            font-weight: 600;
            font-size: var(--_header-font, var(--onyks-size-sm));
            text-transform: uppercase;
            letter-spacing: 0.03em;
            background-color: var(--onyks-surface-1);
            border-bottom: none;
            box-shadow: inset 0 -2px 0 var(--onyks-accent);
        }

        :host([header][size="s"]) { font-size: calc(var(--onyks-size-sm) * 0.85); }
        :host([header][size="m"]) { font-size: var(--onyks-size-sm); }
        :host([header][size="l"]) { font-size: var(--onyks-size-md); }
        :host([header][size="xl"]) { font-size: var(--onyks-size-lg); }

        onyks-checkbox
        {
            display: inline-flex;
            justify-content: center;
            align-items: center;
        }

        .expander
        {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 1.75em;
            height: 1.75em;
            padding: 0;
            border: none;
            border-radius: var(--onyks-radius-md);
            background: transparent;
            color: var(--onyks-accent);
            font-size: inherit;
            cursor: pointer;
        }

        .expander:hover
        {
            background: var(--onyks-surface-1-hover);
        }

        .expander:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: 1px;
        }

        .expander svg
        {
            width: 1em;
            height: 1em;
            transition: transform 0.2s ease;
        }

        :host([expanded]) .expander svg
        {
            transform: rotate(90deg);
        }
    `;
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-table': OnyksTable;
        'onyks-row': OnyksRow;
        'onyks-col': OnyksCol;
    }
}
