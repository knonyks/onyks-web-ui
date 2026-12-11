import { html, nothing } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksCodeBlock } from '../components/code';

type CodeArgs = {
    content: string;
    language: string;
    heading: string;
    'heading-size': string;
    size: string;
    'line-numbers': boolean;
    wrap: boolean;
    'no-copy': boolean;
    onCopied: (e: Event) => void;
};

const TS_SAMPLE = `import { LitElement, html } from 'lit';

/** Says hello. */
export class Greeter extends LitElement
{
    name = 'World';

    render()
    {
        return html\`<p>Hello, \${this.name}!</p>\`;
    }
}`;

const meta: Meta<CodeArgs> = {
    title: 'ONYKS WebUI/Code',
    component: 'onyks-code-block',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-code-block
            .content=${a.content}
            language=${a.language}
            heading=${a.heading || nothing}
            heading-size=${a['heading-size']}
            size=${a.size}
            line-numbers=${a['line-numbers'] ? 'true' : 'false'}
            ?wrap=${a.wrap}
            ?no-copy=${a['no-copy']}
            @copied=${(e: CustomEvent) =>
            {
                // eslint-disable-next-line no-console
                console.log('copied', e.detail);
                a.onCopied(e);
            }}
        ></onyks-code-block>
    `,
    argTypes: {
        content: { description: 'The code (JavaScript property). Alternatively put it inside the element, in a `<template>` for HTML.', control: 'text', table: { category: 'properties' } },
        language: { description: 'Highlighting: `html`, `css`, `js`, `ts`, `jsx`, `tsx`, `json`, `bash`, `python`. Anything else is shown as plain text.', control: { type: 'select' }, options: ['html', 'css', 'js', 'ts', 'jsx', 'tsx', 'json', 'bash', 'python', 'text'], table: { category: 'properties' } },
        heading: { description: 'Shown in the header, e.g. a file name. Defaults to the language.', control: 'text', table: { category: 'properties' } },
        'heading-size': { description: 'Text size of the header (heading and copy button).', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        size: { description: 'Text size of the code.', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        'line-numbers': { description: 'Show line numbers (not with `wrap`).', control: 'boolean', table: { category: 'properties' } },
        wrap: { description: 'Wrap long lines instead of scrolling.', control: 'boolean', table: { category: 'properties' } },
        'no-copy': { description: 'Hide the copy button.', control: 'boolean', table: { category: 'properties' } },
        onCopied: { name: 'copied', description: 'The code was copied. `detail: { text }`', table: { category: 'events' } }
    },
    args: {
        content: TS_SAMPLE,
        language: 'ts',
        heading: 'greeter.ts',
        'heading-size': 'm',
        size: 'm',
        'line-numbers': true,
        wrap: false,
        'no-copy': false,
        onCopied: fn()
    },
    parameters: {
        docs: {
            description: {
                component: 'Highlighted code with line numbers and a copy button. Colours follow the light or dark theme; override them with `--onyks-code-background`, `--onyks-code-header`, `--onyks-code-border` and `--onyks-code-color`. Limit the height with `--onyks-code-max-height`.'
            },
            source: {
                transform: (_c: string, ctx: { args: CodeArgs }) =>
                {
                    const a = ctx.args;
                    const attrs = [
                        `language="${a.language}"`,
                        a.heading ? `heading="${a.heading}"` : '',
                        a['heading-size'] !== 'm' ? `heading-size="${a['heading-size']}"` : '',
                        a.size !== 'm' ? `size="${a.size}"` : '',
                        a['line-numbers'] ? '' : 'line-numbers="false"',
                        a.wrap ? 'wrap' : '',
                        a['no-copy'] ? 'no-copy' : ''
                    ].filter(Boolean).join(' ');

                    return [
                        `<onyks-code-block id="code" ${attrs}></onyks-code-block>`,
                        '',
                        '<script>',
                        `    document.querySelector('#code').content = ${JSON.stringify(a.content.split('\n').slice(0, 3).join('\n') + '\n…')};`,
                        '</script>'
                    ].join('\n');
                }
            }
        }
    }
};

export default meta;
type Story = StoryObj<CodeArgs>;

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const el = canvasElement.querySelector('onyks-code-block') as OnyksCodeBlock;
        const writeText = fn(async (_text: string) => undefined);
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });

        try
        {
            await expect(el.shadowRoot!.querySelectorAll('.token').length).toBeGreaterThan(10);
            await userEvent.click(el.shadowRoot!.querySelector('.copy') as HTMLElement);
            await expect(writeText).toHaveBeenCalledWith(TS_SAMPLE);
            await waitFor(() => expect(el.shadowRoot!.querySelector('.copy')).toHaveTextContent('Copied'));
            await expect(args.onCopied).toHaveBeenCalledTimes(1);
        }
        finally
        {
            delete (navigator as { clipboard?: unknown }).clipboard;
            (args.onCopied as ReturnType<typeof fn>).mockClear();
        }
    }
};

export const HtmlFromTemplate: Story = {
    name: 'HTML written inside the element',
    parameters: {
        controls: { disable: true },
        docs: {
            description: { story: 'Put HTML in a `<template>` so the browser does not render it; the common indentation is removed.' },
            source: {
                code: [
                    '<onyks-code-block language="html" heading="index.html">',
                    '    <template>',
                    '        <onyks-button background="green">Save</onyks-button>',
                    '    </template>',
                    '</onyks-code-block>'
                ].join('\n')
            }
        }
    },
    render: () => html`
        <onyks-code-block language="html" heading="index.html">
            <template>
                <onyks-container type="group" gap="s">
                    <onyks-button background="green">Save</onyks-button>
                    <onyks-button variant="outline">Cancel</onyks-button>
                </onyks-container>
            </template>
        </onyks-code-block>
    `,
    play: async ({ canvasElement }) =>
    {
        const el = canvasElement.querySelector('onyks-code-block') as OnyksCodeBlock;
        await waitFor(() => expect(el.code.startsWith('<onyks-container type="group" gap="s">')).toBe(true));
    }
};

export const Terminal: Story = {
    args: {
        language: 'bash',
        heading: 'Terminal',
        'line-numbers': false,
        content: 'npm i https://github.com/knonyks/onyks-web-ui\nnpm run storybook'
    }
};

export const Wrapped: Story = {
    name: 'Long lines wrapped',
    args: {
        language: 'json',
        heading: 'package.json',
        wrap: true,
        content: JSON.stringify({ name: 'onyks-web-ui', description: 'A set of web components built with Lit, themed with CSS variables, documented in Storybook and published as an ES module.', type: 'module' }, null, 4)
    }
};
