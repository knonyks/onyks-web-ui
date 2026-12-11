import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import Prism from '../utils/prism';
import 'prismjs/components/prism-typescript.js';
import 'prismjs/components/prism-jsx.js';
import 'prismjs/components/prism-tsx.js';
import 'prismjs/components/prism-json.js';
import 'prismjs/components/prism-bash.js';
import 'prismjs/components/prism-python.js';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

const COPY_ICON = 'F759';
const COPIED_ICON = 'F272';

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const outdent = (text: string) =>
{
    const lines = text.replace(/\r\n?/g, '\n').split('\n');

    while (lines.length && lines[0].trim() === '')
    {
        lines.shift();
    }

    while (lines.length && lines[lines.length - 1].trim() === '')
    {
        lines.pop();
    }

    const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => /^[ \t]*/.exec(l)![0].length));

    return lines.map((l) => l.slice(Number.isFinite(indent) ? indent : 0)).join('\n');
};

@customElement('onyks-code-block')
export class OnyksCodeBlock extends LitElement
{
    @property({ type: String })
    content = '';

    @property({ type: String, reflect: true })
    language = 'html';

    @property({ type: String })
    heading = '';

    @property({ type: String, attribute: 'heading-size', reflect: true })
    headingSize: OnyksSize = 'm';

    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: Boolean, attribute: 'line-numbers', converter: { fromAttribute: (v: string | null) => v !== 'false' } })
    lineNumbers = true;

    @property({ type: Boolean, reflect: true })
    wrap = false;

    @property({ type: Boolean, attribute: 'no-copy' })
    noCopy = false;

    @state()
    private _slotted = '';

    @state()
    private _copied = false;

    private _copiedTimer?: number;

    get code()
    {
        return outdent(this.content || this._slotted);
    }

    async copy()
    {
        const text = this.code;

        try
        {
            await navigator.clipboard.writeText(text);
        }
        catch
        {
            const area = document.createElement('textarea');
            area.value = text;
            area.style.cssText = 'position:fixed;opacity:0;';
            document.body.append(area);
            area.select();
            document.execCommand('copy');
            area.remove();
        }

        this._copied = true;
        clearTimeout(this._copiedTimer);
        this._copiedTimer = window.setTimeout(() => this._copied = false, 2000);
        this.dispatchEvent(new CustomEvent('copied', { detail: { text }, bubbles: true, composed: true }));
    }

    disconnectedCallback()
    {
        super.disconnectedCallback();
        clearTimeout(this._copiedTimer);
    }

    protected firstUpdated(changed: PropertyValues<this>)
    {
        super.firstUpdated(changed);
        this._readSlot(this.shadowRoot!.querySelector('slot')!);
    }

    private _readSlot(slot: HTMLSlotElement)
    {
        const nodes = slot.assignedNodes();
        const template = nodes.find((n): n is HTMLTemplateElement => n instanceof HTMLTemplateElement);
        const element = nodes.find((n): n is HTMLElement => n instanceof HTMLElement);

        if (template)
        {
            this._slotted = template.innerHTML;
        }
        else if (element)
        {
            this._slotted = element.innerHTML;
        }
        else
        {
            this._slotted = nodes.map((n) => n.textContent).join('');
        }
    }

    private _highlight(code: string)
    {
        const language = this.language.toLowerCase();
        const grammar = Prism.languages[language];

        return grammar ? Prism.highlight(code, grammar, language) : escapeHtml(code);
    }

    render()
    {
        const code = this.code;
        const lines = code.split('\n').length;
        const showNumbers = this.lineNumbers && !this.wrap;

        return html`
            <slot @slotchange=${(e: Event) => this._readSlot(e.target as HTMLSlotElement)}></slot>

            <div class="header" part="header">
                <span class="title" part="heading">${this.heading || this.language}</span>
                ${this.noCopy ? nothing : html`
                    <button class="copy ${this._copied ? 'copied' : ''}" part="copy-button" type="button" @click=${() => this.copy()}>
                        <span class="onyks-icon" aria-hidden="true">${OnyksIcons.char(this._copied ? COPIED_ICON : COPY_ICON)}</span>
                        <span aria-live="polite">${this._copied ? 'Copied' : 'Copy'}</span>
                    </button>
                `}
            </div>

            <div class="body" part="body" tabindex="0" role="region" aria-label=${this.heading || `${this.language} code`}>
                ${showNumbers ? html`
                    <span class="gutter" aria-hidden="true">${Array.from({ length: lines }, (_, i) => i + 1).join('\n')}</span>
                ` : nothing}
                <pre part="code"><code class="language-${this.language}">${unsafeHTML(this._highlight(code))}</code></pre>
            </div>
        `;
    }

    static styles = [css`
        :host
        {
            --_bg: var(--onyks-background, light-dark(#f6f8fa, #0d1117));
            --_header: var(--onyks-code-header, light-dark(#eef1f4, #161b22));
            --_border: var(--onyks-code-border, light-dark(#d0d7de, #30363d));
            --_text: var(--onyks-code-color, light-dark(#1f2328, #e6edf3));
            --_muted: light-dark(#6e7781, #8b949e);

            display: flex;
            flex-direction: column;
            box-sizing: border-box;
            overflow: hidden;
            border: 1px solid var(--_border);
            border-radius: var(--onyks-radius-md, 8px);
            background: var(--_bg);
            color: var(--_text);
            font-size: 14px;
        }

        :host([size="s"]) { font-size: 12px; }
        :host([size="m"]) { font-size: 14px; }
        :host([size="l"]) { font-size: 16px; }
        :host([size="xl"]) { font-size: 18px; }

        slot
        {
            display: none;
        }

        .header
        {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1em;
            padding: 0.4em 0.5em 0.4em 1em;
            background: var(--_header);
            border-bottom: 1px solid var(--_border);
            color: var(--_muted);
            font-family: var(--onyks-font);
            font-size: var(--onyks-size-md);
        }

        :host([heading-size="s"]) .header { font-size: var(--onyks-size-sm); }
        :host([heading-size="l"]) .header { font-size: var(--onyks-size-lg); }
        :host([heading-size="xl"]) .header { font-size: var(--onyks-size-xl); }

        .title
        {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .copy
        {
            all: unset;
            display: inline-flex;
            align-items: center;
            gap: 0.4em;
            padding: 0.3em 0.6em;
            border-radius: var(--onyks-radius-sm, 4px);
            cursor: pointer;
            transition: color 0.15s ease, background-color 0.15s ease;
        }

        .copy:hover
        {
            color: var(--_text);
            background: color-mix(in srgb, currentColor 10%, transparent);
        }

        .copy:focus-visible, .body:focus-visible
        {
            outline: 2px solid var(--onyks-accent);
            outline-offset: -2px;
        }

        .copy.copied
        {
            color: light-dark(#1a7f37, #3fb950);
        }

        .body
        {
            display: flex;
            overflow: auto;
            max-height: var(--onyks-code-max-height, none);
            font-family: var(--onyks-code-font, ui-monospace, 'Cascadia Code', 'Fira Code', Consolas, monospace);
            line-height: 1.6;
            tab-size: 4;
        }

        .gutter
        {
            position: sticky;
            left: 0;
            flex: 0 0 auto;
            padding: 1em 0.75em 1em 1em;
            background: var(--_bg);
            color: var(--_muted);
            opacity: 0.7;
            text-align: right;
            white-space: pre;
            user-select: none;
        }

        pre
        {
            flex: 1 1 auto;
            margin: 0;
            padding: 1em;
        }

        .gutter + pre
        {
            padding-left: 0.25em;
        }

        code
        {
            font: inherit;
            white-space: pre;
        }

        :host([wrap]) code
        {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .token.comment, .token.prolog, .token.doctype, .token.cdata { color: light-dark(#6e7781, #8b949e); font-style: italic; }
        .token.punctuation { color: var(--_text); opacity: 0.8; }
        .token.keyword, .token.operator, .token.important, .token.rule, .token.atrule { color: light-dark(#cf222e, #ff7b72); }
        .token.string, .token.char, .token.attr-value, .token.regex, .token.url, .token.template-string { color: light-dark(#0a3069, #a5d6ff); }
        .token.number, .token.boolean, .token.constant, .token.symbol, .token.attr-name, .token.property { color: light-dark(#0550ae, #79c0ff); }
        .token.function, .token.function-variable { color: light-dark(#8250df, #d2a8ff); }
        .token.tag, .token.selector, .token.builtin, .token.inserted { color: light-dark(#116329, #7ee787); }
        .token.class-name, .token.variable, .token.parameter { color: light-dark(#953800, #ffa657); }
        .token.deleted { color: light-dark(#82071e, #ffa198); }
        .token.bold { font-weight: bold; }
        .token.italic { font-style: italic; }
    `, OnyksIcons.style];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-code-block': OnyksCodeBlock
    }
}
