import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import type { OnyksDialog } from '../components/dialog';

type DialogArgs = {
    heading: string;
    size: string;
    closable: boolean;
    persistent: boolean;
    'no-scroll-lock': boolean;
    onOpen: (e: Event) => void;
    onRequestClose: (e: Event) => void;
    onClose: (e: Event) => void;
};

const LOREM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed a est id nisi mattis pretium. In lobortis leo et arcu dignissim efficitur. Curabitur ac mattis magna. Vivamus vestibulum, urna ut vulputate commodo, lorem dui semper justo, sit amet luctus augue mauris ac metus.';

type DialogExample = {
    trigger: string;
    content: string[];
    footer?: string[];
    attrs?: Partial<DialogArgs>;
};

const attrList = (args: DialogArgs) => [
    args.heading ? `heading="${args.heading}"` : '',
    args.size !== 'm' ? `size="${args.size}"` : '',
    args.closable ? '' : 'closable="false"',
    args.persistent ? 'persistent' : '',
    args['no-scroll-lock'] ? 'no-scroll-lock' : ''
].filter(Boolean);

const renderDialog = (args: DialogArgs, ex: DialogExample) => html`
    <onyks-button @click=${(e: Event) => ((e.currentTarget as HTMLElement).nextElementSibling as OnyksDialog).show()}>${ex.trigger}</onyks-button>
    <onyks-dialog
        heading=${args.heading}
        size=${args.size}
        .closable=${args.closable}
        ?persistent=${args.persistent}
        ?no-scroll-lock=${args['no-scroll-lock']}
        @open=${args.onOpen}
        @request-close=${args.onRequestClose}
        @close=${args.onClose}
    >
        ${unsafeHTML([...ex.content, ...(ex.footer ?? [])].join('\n'))}
    </onyks-dialog>
`;

const codeFor = (args: DialogArgs, ex: DialogExample) =>
{
    const attrs = attrList(args).join(' ');
    const lines = [
        `<onyks-button onclick="document.querySelector('#dialog').show()">${ex.trigger}</onyks-button>`,
        '',
        `<onyks-dialog id="dialog"${attrs ? ' ' + attrs : ''}>`,
        ...ex.content.map((l) => `    ${l}`),
        ...(ex.footer ? ['', ...ex.footer.map((l) => `    ${l}`)] : []),
        '</onyks-dialog>'
    ];

    lines.push(
        '',
        '<script>',
        '    document.querySelector(\'#dialog\').addEventListener(\'close\', (e) =>',
        '    {',
        '        console.log(e.detail.reason, e.detail.returnValue); // e.g. "button", "confirm"',
        '    });',
        '</script>'
    );

    return lines.join('\n');
};

const example = (ex: DialogExample, extra: Story = {}): Story => ({
    render: (args) => renderDialog(args, ex),
    ...extra,
    args: { ...ex.attrs, ...extra.args },
    parameters: {
        ...extra.parameters,
        docs: {
            ...extra.parameters?.docs,
            source: {
                transform: (_code: string, ctx: { args: DialogArgs }) => codeFor(ctx.args, ex)
            }
        }
    }
});

const FOOTER = [
    '<onyks-button slot="footer" background="gray" dialog-close value="cancel">Cancel</onyks-button>',
    '<onyks-button slot="footer" dialog-close value="confirm">Confirm</onyks-button>'
];

const getDialog = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-dialog') as OnyksDialog;
const getTrigger = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-button') as HTMLElement;
const panel = (dialog: OnyksDialog) => dialog.shadowRoot!.querySelector('dialog') as HTMLDialogElement;

const meta: Meta<DialogArgs> = {
    title: 'ONYKS WebUI/Unstable or unverified/Dialog',
    component: 'onyks-dialog',
    tags: ['autodocs'],
    argTypes: {
        heading: {
            description: 'Dialog title. Use the `header` slot for custom header content.',
            control: 'text',
            table: { category: 'properties' }
        },
        size: {
            description: 'Width: `s` 400px, `m` 560px, `l` 720px, `xl` 960px, `full` the whole viewport. On small screens the dialog always fits the viewport.',
            control: { type: 'select' },
            options: ['s', 'm', 'l', 'xl', 'full'],
            table: { category: 'properties' }
        },
        closable: {
            description: 'Show the × button in the header.',
            control: 'boolean',
            table: { category: 'properties' }
        },
        persistent: {
            description: 'Escape and backdrop clicks do not close the dialog (it shakes instead). Use for decisions the user must make.',
            control: 'boolean',
            table: { category: 'properties' }
        },
        'no-scroll-lock': {
            description: 'Do not lock page scrolling while the dialog is open.',
            control: 'boolean',
            table: { category: 'properties' }
        },
        onOpen: { name: 'open', description: 'The dialog started opening. (`after-open` fires when the animation ends.)', table: { category: 'events' } },
        onRequestClose: { name: 'request-close', description: 'The user tries to close the dialog. Cancelable. `detail: { reason, returnValue }`.', table: { category: 'events' } },
        onClose: { name: 'close', description: 'The dialog started closing. `detail: { reason, returnValue }`; reason is `close-button`, `button`, `backdrop`, `escape` or `method`. (`after-close` fires when the animation ends.)', table: { category: 'events' } }
    },
    args: {
        heading: 'Save changes?',
        size: 'm',
        closable: true,
        persistent: false,
        'no-scroll-lock': false,
        onOpen: fn(),
        onRequestClose: fn(),
        onClose: fn()
    },
    parameters: {
        docs: {
            story: { height: '80px' },
            description: {
                component: `
A modal dialog built on the native \`<dialog>\` element:

* focus moves into the dialog, **Tab stays inside**, and returns to the opener on close;
* the page behind is inert and its scrolling is locked (nested dialogs work);
* closes with **Escape**, a **backdrop click**, the **×** button, or any element with the \`dialog-close\` attribute (its \`value\` becomes \`detail.returnValue\`);
* \`persistent\` blocks Escape and backdrop closing; \`request-close\` can be cancelled, e.g. for unsaved changes;
* the header gets a divider when the content scrolls; the footer shows only when the \`footer\` slot has content.

Open it with \`dialog.show()\` or the \`open\` attribute, close it with \`dialog.close()\` / \`dialog.requestClose()\`.
`
            }
        }
    }
};

export default meta;
type Story = StoryObj<DialogArgs>;

export const Base: Story = example(
    {
        trigger: 'Open dialog',
        content: ['<p>You have unsaved changes in <b>report.docx</b>. Do you want to save them before closing?</p>'],
        footer: FOOTER
    },
    {
        play: async ({ canvasElement, args }) =>
        {
            const dialog = getDialog(canvasElement);

            await userEvent.click(getTrigger(canvasElement));
            await waitFor(() => expect(panel(dialog).open).toBe(true));
            await expect(args.onOpen).toHaveBeenCalledTimes(1);
            await waitFor(() => expect(document.activeElement === dialog || dialog.contains(document.activeElement)).toBe(true));

            await userEvent.keyboard('{Escape}');
            await waitFor(() => expect(panel(dialog).open).toBe(false));
            await expect(dialog.open).toBe(false);
            await expect((args.onClose as ReturnType<typeof fn>).mock.lastCall?.[0].detail.reason).toBe('escape');

            await userEvent.click(getTrigger(canvasElement));
            await waitFor(() => expect(panel(dialog).open).toBe(true));
            await userEvent.click(dialog.querySelector('[value="confirm"]') as HTMLElement);
            await waitFor(() => expect(panel(dialog).open).toBe(false));
            const detail = (args.onClose as ReturnType<typeof fn>).mock.lastCall?.[0].detail;
            await expect(detail).toEqual({ reason: 'button', returnValue: 'confirm' });
        }
    }
);

export const Persistent: Story = example(
    {
        trigger: 'Delete project',
        content: ['<p>This permanently deletes <b>onyks-web-ui</b> and all its data. This action cannot be undone.</p>'],
        footer: [
            '<onyks-button slot="footer" background="gray" dialog-close value="cancel">Cancel</onyks-button>',
            '<onyks-button slot="footer" background="error" dialog-close value="delete">Delete</onyks-button>'
        ],
        attrs: { heading: 'Delete project?', persistent: true, closable: false, size: 's' }
    },
    {
        name: 'Persistent (required decision)',
        parameters: {
            docs: {
                description: {
                    story: 'With `persistent` the dialog ignores Escape and backdrop clicks (it shakes); the user has to choose a button.'
                }
            }
        },
        play: async ({ canvasElement }) =>
        {
            const dialog = getDialog(canvasElement);
            await userEvent.click(getTrigger(canvasElement));
            await waitFor(() => expect(panel(dialog).open).toBe(true));

            await userEvent.keyboard('{Escape}');
            await expect(panel(dialog).open).toBe(true);

            await userEvent.click(dialog.querySelector('[value="cancel"]') as HTMLElement);
            await waitFor(() => expect(panel(dialog).open).toBe(false));
        }
    }
);

export const PreventClose: Story = example(
    {
        trigger: 'Edit profile',
        content: [
            '<onyks-textfield label="Name" placeholder="Name" value="Ada Lovelace" style="width: 100%;" autofocus></onyks-textfield>'
        ],
        footer: FOOTER,
        attrs: { heading: 'Edit profile' }
    },
    {
        name: 'Prevent closing',
        args: {
            onRequestClose: fn((e: Event) =>
            {
                if ((e as CustomEvent).detail.reason !== 'button')
                {
                    e.preventDefault();
                }
            })
        },
        parameters: {
            docs: {
                description: {
                    story: 'Cancel `request-close` to keep the dialog open, e.g. when there are unsaved changes. Here only the footer buttons can close it. `[autofocus]` content gets focus on open.'
                }
            }
        },
        play: async ({ canvasElement, args }) =>
        {
            const dialog = getDialog(canvasElement);
            await userEvent.click(getTrigger(canvasElement));
            await waitFor(() => expect(panel(dialog).open).toBe(true));
            await waitFor(() => expect(document.activeElement).toBe(dialog.querySelector('onyks-textfield')));

            await userEvent.click(dialog.shadowRoot!.querySelector('.close') as HTMLElement);
            await expect(args.onRequestClose).toHaveBeenCalled();
            await expect(panel(dialog).open).toBe(true);

            await userEvent.click(dialog.querySelector('[value="cancel"]') as HTMLElement);
            await waitFor(() => expect(panel(dialog).open).toBe(false));
        }
    }
);

export const LongContent: Story = example(
    {
        trigger: 'Terms of service',
        content: Array.from({ length: 8 }, (_, i) => `<p><b>${i + 1}.</b> ${LOREM}</p>`),
        footer: [
            '<onyks-button slot="footer" background="gray" dialog-close value="decline">Decline</onyks-button>',
            '<onyks-button slot="footer" dialog-close value="accept">Accept</onyks-button>'
        ],
        attrs: { heading: 'Terms of service', size: 'l' }
    },
    {
        name: 'Long content',
        parameters: {
            docs: {
                description: {
                    story: 'The dialog never grows past the viewport. Only the content scrolls; header and footer stay visible, and the header gets a divider once you scroll.'
                }
            }
        }
    }
);

export const NoHeader: Story = example(
    {
        trigger: 'Show message',
        content: ['<p>Your changes have been saved.</p>'],
        footer: ['<onyks-button slot="footer" dialog-close>OK</onyks-button>'],
        attrs: { heading: '', closable: false, size: 's' }
    },
    { name: 'Without header' }
);

export const CustomParts: Story = example(
    {
        trigger: 'Open styled dialog',
        content: ['<p>Style the dialog from outside with <code>::part()</code>: <code>dialog</code>, <code>header</code>, <code>title</code>, <code>close-button</code>, <code>content</code> and <code>footer</code>.</p>'],
        footer: FOOTER,
        attrs: { heading: 'Styled with ::part()' }
    },
    {
        name: 'Styling with parts',
        decorators: [
            (story) => html`
                <style>
                    #styled onyks-dialog::part(dialog) { border: 2px solid var(--onyks-accent); }
                    #styled onyks-dialog::part(header) { background: var(--onyks-accent); color: var(--onyks-on-accent); padding-bottom: 20px; }
                    #styled onyks-dialog::part(content) { padding-top: 20px; }
                </style>
                <div id="styled">${story()}</div>
            `
        ]
    }
);
