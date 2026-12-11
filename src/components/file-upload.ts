import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, query, state } from 'lit/decorators.js';
import { OnyksIcons } from '../utils/icons';
import { OnyksStyles } from '../utils/styles';
import type { OnyksSize } from '../utils/schemas';

const UPLOAD_ICON = 'F358';
const FILE_ICON = 'F392';
const REMOVE_ICON = 'F62A';
const ERROR_ICON = 'F333';

export type OnyksFileRejectReason = 'type' | 'size' | 'count';

export interface OnyksFileRejection
{
    file: File;
    reason: OnyksFileRejectReason;
}

const UNITS: Record<string, number> = { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3 };

const parseSize = (value: string | number | null | undefined) =>
{
    if (typeof value === 'number')
    {
        return value;
    }

    const match = /^\s*([\d.]+)\s*(B|KB|MB|GB)?\s*$/i.exec(value ?? '');
    return match ? Number(match[1]) * UNITS[(match[2] ?? 'B').toUpperCase()] : 0;
};

export const formatFileSize = (bytes: number) =>
{
    const unit = bytes >= UNITS.GB ? 'GB' : bytes >= UNITS.MB ? 'MB' : bytes >= UNITS.KB ? 'KB' : 'B';
    const value = bytes / UNITS[unit];
    return `${unit === 'B' ? value : value.toFixed(value < 10 ? 1 : 0)} ${unit}`;
};

const sameFile = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

@customElement('onyks-file-upload')
export class OnyksFileUpload extends LitElement
{
    static formAssociated = true;

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    radius: 's' | 'm' | 'l' | 'xl' = 'm';

    @property({ type: String, reflect: true })
    padding: 's' | 'm' | 'l' | 'xl' = 'm';

    @property({ type: Boolean, reflect: true })
    multiple = false;

    @property({ type: Boolean, reflect: true })
    disabled = false;

    @property({ type: Boolean, reflect: true })
    required = false;

    @property({ type: String, reflect: true })
    name = '';

    @property({ type: String })
    accept = '';

    @property({ attribute: 'max-size' })
    maxSize: string | number = '';

    @property({ type: Number, attribute: 'max-files' })
    maxFiles = 0;

    @property({ type: String })
    message = 'Drag files here or click to choose';

    @property({ type: String })
    hint = '';

    @property({ type: Boolean, attribute: 'hide-list' })
    hideList = false;

    @state()
    private _files: File[] = [];

    @state()
    private _error = '';

    @state()
    private _dragging = false;

    @state()
    private _formDisabled = false;

    @query('input')
    private _input!: HTMLInputElement;

    private _internals: ElementInternals;
    private _dragDepth = 0;

    constructor()
    {
        super();
        this._internals = this.attachInternals();
    }

    get files(): FileList
    {
        const transfer = new DataTransfer();
        this._files.forEach((f) => transfer.items.add(f));
        return transfer.files;
    }

    open()
    {
        if (!this._isDisabled)
        {
            this._input.click();
        }
    }

    addFiles(files: Iterable<File>): OnyksFileRejection[]
    {
        return this._add(Array.from(files));
    }

    removeFile(file: File | number): boolean
    {
        const index = typeof file === 'number' ? file : this._files.indexOf(file);

        if (index < 0 || index >= this._files.length)
        {
            return false;
        }

        this._files = this._files.filter((_, i) => i !== index);
        this._error = '';
        this._emitChange();
        return true;
    }

    reset()
    {
        this._clear();
        this._emitChange();
    }

    formResetCallback()
    {
        this._clear();
    }

    formDisabledCallback(disabled: boolean)
    {
        this._formDisabled = disabled;
    }

    protected updated(changed: PropertyValues<this>)
    {
        if (changed.has('_files' as keyof OnyksFileUpload) || changed.has('name') || changed.has('required'))
        {
            const data = new FormData();
            this._files.forEach((f) => data.append(this.name, f));
            this._internals.setFormValue(this._files.length ? data : null);

            if (this.required && !this._files.length)
            {
                this._internals.setValidity({ valueMissing: true }, 'Please choose a file.', this.shadowRoot!.querySelector<HTMLElement>('.zone') ?? undefined);
            }
            else
            {
                this._internals.setValidity({});
            }
        }
    }

    private get _isDisabled()
    {
        return this.disabled || this._formDisabled;
    }

    private _clear()
    {
        this._files = [];
        this._error = '';

        if (this._input)
        {
            this._input.value = '';
        }
    }

    private _accepts(file: File)
    {
        const rules = this.accept.split(',').map((r) => r.trim().toLowerCase()).filter(Boolean);

        if (!rules.length)
        {
            return true;
        }

        const name = file.name.toLowerCase();
        const type = (file.type || '').toLowerCase();

        return rules.some((rule) =>
        {
            if (rule.startsWith('.'))
            {
                return name.endsWith(rule);
            }

            if (rule.endsWith('/*'))
            {
                return type.startsWith(rule.slice(0, -1));
            }

            return type === rule;
        });
    }

    private _add(incoming: File[]): OnyksFileRejection[]
    {
        if (this._isDisabled || !incoming.length)
        {
            return [];
        }

        const maxSize = parseSize(this.maxSize);
        const rejected: OnyksFileRejection[] = [];
        const accepted: File[] = [];

        for (const file of incoming)
        {
            if (!this._accepts(file))
            {
                rejected.push({ file, reason: 'type' });
            }
            else if (maxSize && file.size > maxSize)
            {
                rejected.push({ file, reason: 'size' });
            }
            else
            {
                accepted.push(file);
            }
        }

        let next = this.multiple
            ? [...this._files, ...accepted.filter((f) => !this._files.some((old) => sameFile(old, f)))]
            : accepted.slice(0, 1);

        if (!this.multiple && accepted.length > 1)
        {
            accepted.slice(1).forEach((file) => rejected.push({ file, reason: 'count' }));
        }

        if (this.multiple && this.maxFiles > 0 && next.length > this.maxFiles)
        {
            next.slice(this.maxFiles).forEach((file) => rejected.push({ file, reason: 'count' }));
            next = next.slice(0, this.maxFiles);
        }

        this._error = this._describe(rejected);

        if (rejected.length)
        {
            this.dispatchEvent(new CustomEvent('reject', { detail: { files: rejected }, bubbles: true, composed: true }));
        }

        if (accepted.length && (next.length !== this._files.length || next.some((f, i) => f !== this._files[i])))
        {
            this._files = next;
            this._emitChange();
        }

        return rejected;
    }

    private _describe(rejected: OnyksFileRejection[])
    {
        if (!rejected.length)
        {
            return '';
        }

        const { file, reason } = rejected[0];
        const more = rejected.length > 1 ? ` (+${rejected.length - 1} more)` : '';

        if (reason === 'type')
        {
            return `${file.name}: this file type is not allowed${more}.`;
        }

        if (reason === 'size')
        {
            return `${file.name} is larger than ${formatFileSize(parseSize(this.maxSize))}${more}.`;
        }

        return this.multiple ? `You can add up to ${this.maxFiles} files.` : 'Only one file can be added.';
    }

    private _emitChange()
    {
        this.dispatchEvent(new CustomEvent('change', { detail: { files: [...this._files] }, bubbles: true, composed: true }));
    }

    private _onInputChange(e: Event)
    {
        e.stopPropagation();
        this._add(Array.from(this._input.files ?? []));
        this._input.value = '';
    }

    private _onKeyDown(e: KeyboardEvent)
    {
        if (e.key === 'Enter' || e.key === ' ')
        {
            e.preventDefault();
            this.open();
        }
    }

    private _onDragEnter(e: DragEvent)
    {
        e.preventDefault();

        if (!this._isDisabled)
        {
            this._dragDepth++;
            this._dragging = true;
        }
    }

    private _onDragOver(e: DragEvent)
    {
        e.preventDefault();

        if (e.dataTransfer)
        {
            e.dataTransfer.dropEffect = this._isDisabled ? 'none' : 'copy';
        }
    }

    private _onDragLeave()
    {
        this._dragDepth = Math.max(0, this._dragDepth - 1);
        this._dragging = this._dragDepth > 0;
    }

    private _onDrop(e: DragEvent)
    {
        e.preventDefault();
        this._dragDepth = 0;
        this._dragging = false;
        this._add(Array.from(e.dataTransfer?.files ?? []));
    }

    private get _hint()
    {
        if (this.hint)
        {
            return this.hint;
        }

        const parts = [
            this.accept ? this.accept.split(',').map((a) => a.trim()).join(', ') : '',
            parseSize(this.maxSize) ? `max ${formatFileSize(parseSize(this.maxSize))}` : '',
            this.multiple && this.maxFiles ? `up to ${this.maxFiles} files` : ''
        ].filter(Boolean);

        return parts.join(' · ');
    }

    render()
    {
        const disabled = this._isDisabled;
        const hint = this._hint;

        return html`
            <input
                type="file"
                tabindex="-1"
                aria-hidden="true"
                ?multiple=${this.multiple}
                ?disabled=${disabled}
                accept=${this.accept || nothing}
                @change=${this._onInputChange}
                @cancel=${() => this.dispatchEvent(new Event('cancel', { bubbles: true, composed: true }))}
            />

            <div
                class="zone ${this._dragging ? 'dragover' : ''}"
                part="zone"
                role="button"
                tabindex=${disabled ? '-1' : '0'}
                aria-disabled=${disabled ? 'true' : 'false'}
                aria-describedby="hint error"
                @click=${() => this.open()}
                @keydown=${this._onKeyDown}
                @dragenter=${this._onDragEnter}
                @dragover=${this._onDragOver}
                @dragleave=${this._onDragLeave}
                @drop=${this._onDrop}
            >
                <span class="icon onyks-icon" aria-hidden="true">${OnyksIcons.char(UPLOAD_ICON)}</span>
                <span class="message" part="message">${this.message}</span>
                <span class="hint" id="hint" part="hint" ?hidden=${!hint}>${hint}</span>
            </div>

            <div class="error" id="error" part="error" role="alert" ?hidden=${!this._error}>
                <span class="onyks-icon" aria-hidden="true">${OnyksIcons.char(ERROR_ICON)}</span>
                ${this._error}
            </div>

            ${this.hideList || !this._files.length ? nothing : html`
                <ul class="files" part="file-list" aria-label="Selected files">
                    ${this._files.map((file, index) => html`
                        <li class="file" part="file">
                            <span class="onyks-icon file-icon" aria-hidden="true">${OnyksIcons.char(FILE_ICON)}</span>
                            <span class="file-name" title=${file.name}>${file.name}</span>
                            <span class="file-size">${formatFileSize(file.size)}</span>
                            <button
                                class="remove onyks-icon"
                                part="remove-button"
                                type="button"
                                aria-label="Remove ${file.name}"
                                ?disabled=${disabled}
                                @click=${() => this.removeFile(index)}
                            >${OnyksIcons.char(REMOVE_ICON)}</button>
                        </li>
                    `)}
                </ul>
            `}
        `;
    }

    static styles = [css`
        :host
        {
            display: flex;
            flex-direction: column;
            gap: var(--onyks-spacing-sm, 8px);
            box-sizing: border-box;
            font-family: var(--onyks-font);
            color: var(--onyks-on-surface-1);
        }

        [hidden]
        {
            display: none !important;
        }

        input
        {
            display: none;
        }

        .zone
        {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 0.35em;
            box-sizing: border-box;
            min-height: 7em;
            text-align: center;
            border: 1.5px dashed var(--onyks-surface-1-border);
            background-color: var(--onyks-surface-1);
            cursor: pointer;
            transition: background-color 0.15s ease, border-color 0.15s ease;
        }

        .zone:hover
        {
            border-color: var(--onyks-accent);
            background-color: var(--onyks-surface-1-hover);
        }

        .zone:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: 2px;
        }

        .zone.dragover
        {
            border-style: solid;
            border-color: var(--onyks-accent);
            background-color: color-mix(in srgb, var(--onyks-accent) 12%, var(--onyks-surface-1));
        }

        .zone[aria-disabled="true"]
        {
            opacity: 0.5;
            cursor: not-allowed;
            border-color: var(--onyks-surface-1-border);
            background-color: var(--onyks-surface-1);
        }

        .icon
        {
            font-size: 1.75em;
            color: var(--onyks-accent);
        }

        .zone[aria-disabled="true"] .icon
        {
            color: inherit;
        }

        .message
        {
            font-weight: 500;
        }

        .hint
        {
            font-size: 0.8em;
            opacity: 0.65;
        }

        .error
        {
            display: flex;
            align-items: center;
            gap: 0.4em;
            font-size: 0.85em;
            color: var(--onyks-error);
        }

        .files
        {
            display: flex;
            flex-direction: column;
            gap: 4px;
            margin: 0;
            padding: 0;
            list-style: none;
        }

        .file
        {
            display: flex;
            align-items: center;
            gap: 0.6em;
            padding: 0.4em 0.4em 0.4em 0.75em;
            border: 1px solid var(--onyks-surface-1-border);
            border-radius: var(--onyks-radius-sm, 4px);
            background-color: var(--onyks-surface-1);
            font-size: 0.9em;
        }

        .file-icon
        {
            opacity: 0.7;
        }

        .file-name
        {
            flex: 1 1 auto;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .file-size
        {
            flex: 0 0 auto;
            opacity: 0.65;
            font-variant-numeric: tabular-nums;
        }

        .remove
        {
            all: unset;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 1.75em;
            height: 1.75em;
            border-radius: var(--onyks-radius-sm, 4px);
            cursor: pointer;
            opacity: 0.7;
        }

        .remove:hover
        {
            opacity: 1;
            background-color: var(--onyks-surface-1-hover);
        }

        .remove:focus-visible
        {
            opacity: 1;
            outline: 2px solid var(--onyks-accent);
        }

        .remove:disabled
        {
            cursor: not-allowed;
        }
    `, OnyksIcons.style, OnyksStyles.radius('.zone'), OnyksStyles.padding('.zone'), OnyksStyles.size()];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-file-upload': OnyksFileUpload
    }
}
