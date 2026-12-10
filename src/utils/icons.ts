import { css } from 'lit';

const CODE_POINT = /^(?:\\|U\+|0x)?([0-9a-f]{1,6})$/i;

export class OnyksIcons
{
    static char = (code: string | null | undefined): string =>
    {
        const match = CODE_POINT.exec((code ?? '').trim());

        if (!match)
        {
            return '';
        }

        const value = parseInt(match[1], 16);

        return value <= 0x10ffff ? String.fromCodePoint(value) : '';
    };

    static style = css`
        .onyks-icon
        {
            font-family: 'bootstrap-icons';
            font-style: normal;
            font-weight: normal;
            font-variant: normal;
            text-transform: none;
            line-height: 1;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
        }
    `;
}

/** @deprecated Use `OnyksIcons.char()`. */
export const onyksIconChar = OnyksIcons.char;

/** @deprecated Use `OnyksIcons.style`. */
export const onyksIconStyle = OnyksIcons.style;
