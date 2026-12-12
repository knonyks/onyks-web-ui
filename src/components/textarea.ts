import { css, html } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { OnyksField } from '../utils/field';
import { OnyksStyles } from '../utils/styles';

export type OnyksTextareaResize = 'none' | 'vertical' | 'horizontal' | 'both' | 'auto';

@customElement('onyks-textarea')
export class OnyksTextarea extends OnyksField
{
    @property({ type: Number, reflect: true })
    rows = 3;

    @property({ type: String, reflect: true })
    resize: OnyksTextareaResize = 'vertical';

    @property({ type: Boolean, reflect: true })
    counter = false;

    @query('textarea')
    private _textarea?: HTMLTextAreaElement;

    protected get _control()
    {
        return this._textarea ?? null;
    }

    protected _counter()
    {
        if (!this.counter)
        {
            return '';
        }

        return this.maxlength ? `${this.value.length} / ${this.maxlength}` : String(this.value.length);
    }

    render()
    {
        const disabled = this._isDisabled;

        return html`
            ${this._renderLabel()}
            <div part="control" class="control ${this._showError ? 'invalid' : ''} ${disabled ? 'disabled' : ''}">
                <textarea
                    id="control"
                    part="textarea"
                    .value=${live(this.value)}
                    rows=${this.rows}
                    style="--rows: ${this.rows}"
                    placeholder=${ifDefined(this.placeholder || undefined)}
                    minlength=${ifDefined(this.minlength || undefined)}
                    maxlength=${ifDefined(this.maxlength || undefined)}
                    ?disabled=${disabled}
                    ?readonly=${this.readonly}
                    ?required=${this.required}
                    aria-invalid=${this._showError ? 'true' : 'false'}
                    aria-describedby=${this._describedBy()}
                    @input=${this._onInput}
                    @change=${this._onChange}
                    @blur=${this._onBlur}
                ></textarea>
            </div>
            ${this._renderFooter()}
        `;
    }

    static styles = [OnyksField.fieldStyles, OnyksStyles.scroll('textarea'), css`
        :host
        {
            display: flex;
            width: 100%;
        }

        .control
        {
            align-items: stretch;
        }

        textarea
        {
            resize: vertical;
            min-height: calc(1lh + 2 * var(--field-padding-y));
            line-height: 1.4;
        }

        :host([resize="none"]) textarea { resize: none; }
        :host([resize="horizontal"]) textarea { resize: horizontal; }
        :host([resize="both"]) textarea { resize: both; }

        :host([resize="auto"]) textarea
        {
            resize: none;
            field-sizing: content;
            min-height: calc(var(--rows) * 1lh + 2 * var(--field-padding-y));
        }
    `];
}

declare global
{
    interface HTMLElementTagNameMap
    {
        'onyks-textarea': OnyksTextarea;
    }
}
