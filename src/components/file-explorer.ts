import { LitElement, html, css, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { repeat } from 'lit/directives/repeat.js';
import { OnyksStyles } from '../utils/styles';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

export interface OnyksItem
{
    type: string;
    name: string;
    id?: string;
    meta?: string;
    icon?: string;
}

export interface OnyksItemType
{
    type: string;
    icon: string;
    isLikeDir: boolean;
}

export type OnyksFileExplorerView = 'list' | 'grid';

const DEFAULT_TYPES: OnyksItemType[] = [
    { type: 'folder', icon: 'F3D1', isLikeDir: true },  // folder-fill
    { type: 'file', icon: 'F392', isLikeDir: false }    // file-earmark
];

const EMPTY_ICON = 'F3D8'; // folder2-open

const keyOf = (item: OnyksItem) => item.id ?? item.name;

const breakable = (name: string) => name.split(/(?<=[._-])/).map((part, i) => i ? html`<wbr>${part}` : part);

@customElement('onyks-file-explorer')
export class OnyksFileExplorer extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: Boolean, reflect: true })
    multiple = false;

    @property({ type: Array })
    content: OnyksItem[] = [];

    @property({ type: Array })
    types: OnyksItemType[] = DEFAULT_TYPES;

    @property({ type: String, reflect: true })
    view: OnyksFileExplorerView = 'list';

    @property({ type: String, reflect: true, attribute: 'empty-alert' })
    emptyAlert = 'This folder is empty';

    @property({ type: String })
    label = 'Files';

    @state() private _selected = new Set<string>();
    @state() private _focusIndex = 0;

    private _anchor = 0;

    getSelectedItems(): OnyksItem[]
    {
        return this.content.filter((item) => this._selected.has(keyOf(item)));
    }

    selectAll()
    {
        if (this.multiple)
        {
            this._setSelection(this.content.map(keyOf));
        }
    }

    clearSelection()
    {
        this._setSelection([]);
    }

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('content'))
        {
            const keys = new Set(this.content.map(keyOf));
            const kept = [...this._selected].filter((k) => keys.has(k));

            if (kept.length !== this._selected.size)
            {
                this._selected = new Set(kept);
            }

            this._focusIndex = Math.min(this._focusIndex, Math.max(0, this.content.length - 1));

            if (changed.get('content') !== undefined)
            {
                this._focusIndex = 0;
                this._anchor = 0;
            }
        }
    }

    private _setSelection(keys: string[])
    {
        const next = new Set(keys);
        const same = next.size === this._selected.size && [...next].every((k) => this._selected.has(k));

        if (same)
        {
            return;
        }

        this._selected = next;
        this.dispatchEvent(new CustomEvent<{ items: OnyksItem[] }>('select', {
            detail: { items: this.getSelectedItems() },
            bubbles: true,
            composed: true
        }));
    }

    private _selectRange(from: number, to: number, add: boolean)
    {
        const [a, b] = from < to ? [from, to] : [to, from];
        const range = this.content.slice(a, b + 1).map(keyOf);
        this._setSelection(add ? [...this._selected, ...range] : range);
    }

    private _handleItemClick(e: MouseEvent, index: number)
    {
        const key = keyOf(this.content[index]);
        const toggle = this.multiple && (e.ctrlKey || e.metaKey);
        const range = this.multiple && e.shiftKey;

        if (range)
        {
            this._selectRange(this._anchor, index, toggle);
        }
        else if (toggle)
        {
            const next = new Set(this._selected);

            if (next.has(key))
            {
                next.delete(key);
            }
            else
            {
                next.add(key);
            }

            this._setSelection([...next]);
            this._anchor = index;
        }
        else
        {
            this._setSelection([key]);
            this._anchor = index;
        }

        this._focusIndex = index;
    }

    private _open(index: number)
    {
        const item = this.content[index];

        if (!item)
        {
            return;
        }

        this.dispatchEvent(new CustomEvent('item-open', { detail: { item }, bubbles: true, composed: true }));

        if (this._typeOf(item)?.isLikeDir)
        {
            this._setSelection([]);
            this.dispatchEvent(new CustomEvent<{ folder: OnyksItem }>('enter-folder', { detail: { folder: item }, bubbles: true, composed: true }));
        }
    }

    private _columns()
    {
        if (this.view !== 'grid')
        {
            return 1;
        }

        const items = this.renderRoot.querySelectorAll<HTMLElement>('.item');

        if (items.length < 2)
        {
            return 1;
        }

        const top = items[0].offsetTop;
        const perRow = Array.from(items).findIndex((el) => el.offsetTop !== top);
        return perRow === -1 ? items.length : perRow;
    }

    private _handleKeydown(e: KeyboardEvent)
    {
        const count = this.content.length;

        if (!count)
        {
            return;
        }

        const cols = this._columns();
        let next = this._focusIndex;

        switch (e.key)
        {
            case 'ArrowDown': next += cols; break;
            case 'ArrowUp': next -= cols; break;
            case 'ArrowRight': if (this.view === 'grid') next += 1; else return; break;
            case 'ArrowLeft': if (this.view === 'grid') next -= 1; else return; break;
            case 'Home': next = 0; break;
            case 'End': next = count - 1; break;
            case 'Enter':
                e.preventDefault();
                this._open(this._focusIndex);
                return;
            case ' ':
            {
                e.preventDefault();
                const key = keyOf(this.content[this._focusIndex]);
                if (this.multiple && (e.ctrlKey || e.metaKey) && this._selected.has(key))
                {
                    this._setSelection([...this._selected].filter((k) => k !== key));
                }
                else
                {
                    this._setSelection(this.multiple && (e.ctrlKey || e.metaKey) ? [...this._selected, key] : [key]);
                }
                this._anchor = this._focusIndex;
                return;
            }
            case 'a':
            case 'A':
                if ((e.ctrlKey || e.metaKey) && this.multiple)
                {
                    e.preventDefault();
                    this.selectAll();
                }
                return;
            case 'Escape':
                if (this._selected.size)
                {
                    e.preventDefault();
                    this.clearSelection();
                }
                return;
            default:
                return;
        }

        e.preventDefault();
        next = Math.max(0, Math.min(count - 1, next));
        this._focusIndex = next;

        if (e.shiftKey && this.multiple)
        {
            this._selectRange(this._anchor, next, false);
        }
        else if (!(e.ctrlKey || e.metaKey))
        {
            this._setSelection([keyOf(this.content[next])]);
            this._anchor = next;
        }

        this.updateComplete.then(() =>
        {
            const el = this.renderRoot.querySelector<HTMLElement>(`.item[data-index="${next}"]`);
            el?.focus();
            el?.scrollIntoView({ block: 'nearest' });
        });
    }

    private _typeOf(item: OnyksItem)
    {
        return this.types.find((t) => t.type === item.type);
    }

    private _renderItem(item: OnyksItem, index: number)
    {
        const selected = this._selected.has(keyOf(item));
        const type = this._typeOf(item);
        const glyph = OnyksIcons.char(item.icon ?? type?.icon ?? '');

        return html`
            <div
                class=${classMap({ item: true, selected, folder: !!type?.isLikeDir })}
                part="item"
                role="option"
                data-index=${index}
                aria-selected=${selected ? 'true' : 'false'}
                tabindex=${index === this._focusIndex ? '0' : '-1'}
                title=${item.name}
                @click=${(e: MouseEvent) => this._handleItemClick(e, index)}
                @dblclick=${() => this._open(index)}
                @focus=${() => (this._focusIndex = index)}
            >
                <span class="icon onyks-icon" part="icon" aria-hidden="true">${glyph}</span>
                <span class="name" part="name">${breakable(item.name)}</span>
                ${item.meta && this.view === 'list' ? html`<span class="meta" part="meta">${item.meta}</span>` : nothing}
            </div>
        `;
    }

    protected render()
    {
        if (!this.content?.length)
        {
            return html`
                <div class="base empty" part="base empty" role="status">
                    <span class="empty-icon onyks-icon" aria-hidden="true">${OnyksIcons.char(EMPTY_ICON)}</span>
                    <span>${this.emptyAlert}</span>
                </div>
            `;
        }

        return html`
            <div
                class="base onyks-scroll"
                part="base"
                role="listbox"
                aria-label=${this.label}
                aria-multiselectable=${this.multiple ? 'true' : 'false'}
                @keydown=${this._handleKeydown}
            >
                ${repeat(this.content, keyOf, (item, index) => this._renderItem(item, index))}
            </div>
        `;
    }

    static styles = [css`
        :host
        {
            display: block;
            box-sizing: border-box;
            height: 320px;
            min-height: 120px;
            font-family: var(--onyks-font);
            color: var(--onyks-on-surface-1);
            user-select: none;
        }

        .base
        {
            box-sizing: border-box;
            height: 100%;
            overflow: auto;
            overscroll-behavior: contain;
            padding: 4px;
            background: var(--onyks-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-md, 8px);
        }

        .item
        {
            display: flex;
            align-items: center;
            gap: 0.65em;
            padding: 0.45em 0.6em;
            border-radius: var(--onyks-radius-sm, 4px);
            cursor: default;
            outline: none;
            line-height: 1.3;
        }

        .item + .item
        {
            margin-top: 1px;
        }

        .item:hover
        {
            background: var(--onyks-surface-1-hover);
        }

        .item.selected
        {
            background: color-mix(in srgb, var(--onyks-accent) 22%, var(--onyks-surface-1));
        }

        .item.selected:hover
        {
            background: color-mix(in srgb, var(--onyks-accent) 30%, var(--onyks-surface-1));
        }

        .item:focus-visible
        {
            box-shadow: inset 0 0 0 2px var(--onyks-info, #0059ff);
        }

        .icon
        {
            flex: 0 0 auto;
            width: 1.25em;
            text-align: center;
            font-size: 1.15em;
            opacity: 0.85;
        }

        .folder .icon
        {
            color: var(--onyks-warning, #e0b030);
            opacity: 1;
        }

        .name
        {
            flex: 1 1 auto;
            min-width: 0;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .meta
        {
            flex: 0 0 auto;
            font-size: 0.85em;
            opacity: 0.6;
            font-variant-numeric: tabular-nums;
        }

        :host([view="grid"]) .base:not(.empty)
        {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(6.5em, 1fr));
            align-content: start;
            gap: 4px;
        }

        :host([view="grid"]) .item
        {
            flex-direction: column;
            justify-content: flex-start;
            gap: 0.35em;
            margin: 0;
            padding: 0.75em 0.4em 0.6em;
            text-align: center;
        }

        :host([view="grid"]) .icon
        {
            width: auto;
            font-size: 2.4em;
        }

        :host([view="grid"]) .name
        {
            width: 100%;
            white-space: normal;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow-wrap: break-word;
            font-size: 0.9em;
        }

        .empty
        {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 0.5em;
            text-align: center;
            opacity: 0.75;
        }

        .empty-icon
        {
            font-size: 2.5em;
            opacity: 0.6;
        }
    `, OnyksIcons.style, OnyksStyles.size('.base'), OnyksStyles.scroll('.onyks-scroll')];
}
