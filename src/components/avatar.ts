import { LitElement, css, html, type PropertyValues } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { OnyksIcons } from '../utils/icons';
import type { OnyksSize } from '../utils/schemas';

export type OnyksAvatarShape = 'circle' | 'square';

const PERSON_ICON = 'F4DA';
const looksLikeUrl = (value: string) => /[/.:]/.test(value);

@customElement('onyks-avatar')
export class OnyksAvatar extends LitElement
{
    @property({ type: String, reflect: true })
    size: OnyksSize = 'm';

    @property({ type: String })
    src = '';

    @property({ type: String })
    alt = '';

    @property({ type: String })
    emoji = '';

    @property({ type: String, reflect: true })
    shape: OnyksAvatarShape = 'circle';

    @state()
    private _failed = false;

    protected willUpdate(changed: PropertyValues<this>)
    {
        if (changed.has('src'))
        {
            this._failed = false;
        }
    }

    private get _image()
    {
        return this.src && looksLikeUrl(this.src) && !this._failed ? this.src : '';
    }

    private get _text()
    {
        return this.emoji || (this.src && !looksLikeUrl(this.src) ? this.src : '');
    }

    render()
    {
        const image = this._image;
        const text = this._text;

        if (image)
        {
            return html`<img part="image" src=${image} alt=${this.alt} @error=${() => this._failed = true} />`;
        }

        return html`
            <span part="fallback" class=${text ? 'text' : 'onyks-icon'} role="img" aria-label=${this.alt || text || 'avatar'}>
                ${text || OnyksIcons.char(PERSON_ICON)}
            </span>
        `;
    }

    static styles = [css`
        :host
        {
            --_size: 3rem;

            display: inline-flex;
            flex: 0 0 auto;
            align-items: center;
            justify-content: center;
            width: var(--_size);
            height: var(--_size);
            box-sizing: border-box;
            overflow: hidden;
            border-radius: 50%;
            background-color: var(--onyks-surface-1);
            color: var(--onyks-on-surface-1);
            border: 1px solid var(--onyks-surface-1-border);
            font-size: calc(var(--_size) * 0.5);
            line-height: 1;
            user-select: none;
            vertical-align: middle;
        }

        :host([size="s"]) { --_size: 2rem; }
        :host([size="m"]) { --_size: 3rem; }
        :host([size="l"]) { --_size: 4.5rem; }
        :host([size="xl"]) { --_size: 7rem; }

        :host([shape="square"])
        {
            border-radius: var(--onyks-radius-md, 8px);
        }

        img
        {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .onyks-icon
        {
            font-size: 0.85em;
            opacity: 0.8;
        }
    `, OnyksIcons.style];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-avatar': OnyksAvatar
    }
}
