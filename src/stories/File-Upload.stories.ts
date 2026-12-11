import { html, nothing } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksFileUpload } from '../components/file-upload';

type UploadArgs = {
    size: string;
    radius: string;
    padding: string;
    multiple: boolean;
    disabled: boolean;
    required: boolean;
    accept: string;
    'max-size': string;
    'max-files': number;
    message: string;
    hint: string;
    'hide-list': boolean;
    onChange: (e: Event) => void;
    onReject: (e: Event) => void;
    onCancel: (e: Event) => void;
};

const SPACING = ['s', 'm', 'l', 'xl'];

const code = (a: Partial<UploadArgs>) =>
{
    const attrs = [
        a.size && a.size !== 'm' ? `size="${a.size}"` : '',
        a.radius && a.radius !== 'm' ? `radius="${a.radius}"` : '',
        a.padding && a.padding !== 'm' ? `padding="${a.padding}"` : '',
        a.multiple ? 'multiple' : '',
        a.disabled ? 'disabled' : '',
        a.required ? 'required' : '',
        a.accept ? `accept="${a.accept}"` : '',
        a['max-size'] ? `max-size="${a['max-size']}"` : '',
        a['max-files'] ? `max-files="${a['max-files']}"` : '',
        a.message && a.message !== meta.args!.message ? `message="${a.message}"` : '',
        a.hint ? `hint="${a.hint}"` : '',
        a['hide-list'] ? 'hide-list' : ''
    ].filter(Boolean).join(' ');

    return `<onyks-file-upload${attrs ? ' ' + attrs : ''}></onyks-file-upload>`;
};

const log = (name: string, handler: (e: Event) => void) => (e: Event) =>
{
    // eslint-disable-next-line no-console
    console.log(name, (e as CustomEvent).detail ?? '');
    handler(e);
};

const meta: Meta<UploadArgs> = {
    title: 'ONYKS WebUI/Unstable or unverified/File Upload',
    component: 'onyks-file-upload',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-file-upload
            style="max-width: 480px;"
            size=${a.size}
            radius=${a.radius}
            padding=${a.padding}
            ?multiple=${a.multiple}
            ?disabled=${a.disabled}
            ?required=${a.required}
            accept=${a.accept || nothing}
            max-size=${a['max-size'] || nothing}
            max-files=${a['max-files'] || nothing}
            message=${a.message}
            hint=${a.hint || nothing}
            ?hide-list=${a['hide-list']}
            @change=${log('change', a.onChange)}
            @reject=${log('reject', a.onReject)}
            @cancel=${log('cancel', a.onCancel)}
        ></onyks-file-upload>
    `,
    argTypes: {
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        radius: { control: { type: 'select' }, options: SPACING, table: { category: 'properties' } },
        padding: { control: { type: 'select' }, options: SPACING, table: { category: 'properties' } },
        multiple: { description: 'Allow several files. New files are added to the list.', control: 'boolean', table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        required: { description: 'In a form: at least one file must be chosen.', control: 'boolean', table: { category: 'properties' } },
        accept: { description: 'Allowed types, like the native input: `image/*`, `.pdf,.docx`, `application/json`. Also checked for dropped files.', control: 'text', table: { category: 'properties' } },
        'max-size': { description: 'Largest allowed file: bytes or e.g. `5MB`, `500KB`.', control: 'text', table: { category: 'properties' } },
        'max-files': { description: 'With `multiple`: the most files that can be added.', control: { type: 'number', min: 0 }, table: { category: 'properties' } },
        message: { description: 'Main text in the drop zone.', control: 'text', table: { category: 'properties' } },
        hint: { description: 'Small text under the message. Defaults to a summary of `accept`, `max-size` and `max-files`.', control: 'text', table: { category: 'properties' } },
        'hide-list': { description: 'Do not show the list of chosen files.', control: 'boolean', table: { category: 'properties' } },
        onChange: { name: 'change', description: 'The list of files changed. `detail: { files }`', table: { category: 'events' } },
        onReject: { name: 'reject', description: 'Some files were not added. `detail: { files: [{ file, reason }] }`, reason: `type`, `size` or `count`.', table: { category: 'events' } },
        onCancel: { name: 'cancel', description: 'The file picker was closed without choosing a file.', table: { category: 'events' } }
    },
    args: {
        size: 'm',
        radius: 'm',
        padding: 'm',
        multiple: false,
        disabled: false,
        required: false,
        accept: '',
        'max-size': '',
        'max-files': 0,
        message: 'Drag files here or click to choose',
        hint: '',
        'hide-list': false,
        onChange: fn(),
        onReject: fn(),
        onCancel: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
Drop zone for choosing files, with a list of chosen files. Works with the keyboard (Enter / Space opens the picker) and in forms (\`name\`).

Methods: \`open()\`, \`addFiles(files)\`, \`removeFile(fileOrIndex)\`, \`reset()\`. The \`files\` property is a \`FileList\`, like on \`<input type="file">\`.
`
            },
            source: {
                transform: (_c: string, ctx: { args: UploadArgs }) => code(ctx.args)
            }
        }
    }
};

export default meta;
type Story = StoryObj<UploadArgs>;

const uploadIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-file-upload') as OnyksFileUpload;
const file = (name: string, type: string, bytes = 1024) => new File([new Uint8Array(bytes)], name, { type });
const fileNames = (el: OnyksFileUpload) => Array.from(el.files).map((f) => f.name);

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const el = uploadIn(canvasElement);

        el.addFiles([file('report.pdf', 'application/pdf')]);
        el.addFiles([file('photo.jpg', 'image/jpeg')]);
        await expect(fileNames(el)).toEqual(['photo.jpg']);
        await expect(args.onChange).toHaveBeenCalledTimes(2);

        await waitFor(() => expect(el.shadowRoot!.querySelector('.file-name')).toHaveTextContent('photo.jpg'));
        await userEvent.click(el.shadowRoot!.querySelector('.remove') as HTMLElement);
        await expect(el.files.length).toBe(0);

        (args.onChange as ReturnType<typeof fn>).mockClear();
    }
};

export const Multiple: Story = {
    args: { multiple: true, 'max-files': 3 },
    play: async ({ canvasElement, args }) =>
    {
        const el = uploadIn(canvasElement);

        el.addFiles([file('a.txt', 'text/plain'), file('b.txt', 'text/plain')]);
        el.addFiles([file('c.txt', 'text/plain'), file('d.txt', 'text/plain')]);
        await expect(fileNames(el)).toEqual(['a.txt', 'b.txt', 'c.txt']);
        await expect(args.onReject).toHaveBeenCalledTimes(1);
        await waitFor(() => expect(el.shadowRoot!.querySelector('.error')).toHaveTextContent('up to 3 files'));
    }
};

export const ImagesOnly: Story = {
    name: 'Images only, max 2 MB',
    args: { accept: 'image/*', 'max-size': '2MB', multiple: true },
    play: async ({ canvasElement }) =>
    {
        const el = uploadIn(canvasElement);
        const rejected = el.addFiles([
            file('cat.png', 'image/png'),
            file('notes.txt', 'text/plain'),
            file('huge.jpg', 'image/jpeg', 3 * 1024 * 1024)
        ]);

        await expect(fileNames(el)).toEqual(['cat.png']);
        await expect(rejected.map((r) => r.reason)).toEqual(['type', 'size']);
        await expect(el.shadowRoot!.querySelector('.hint')).toHaveTextContent('image/* · max 2.0 MB');
    }
};

export const Disabled: Story = {
    args: { disabled: true }
};

export const Keyboard: Story = {
    name: 'Keyboard',
    parameters: { docs: { description: { story: 'Tab to the drop zone and press Enter or Space to open the file picker.' } } },
    play: async ({ canvasElement }) =>
    {
        const el = uploadIn(canvasElement);
        const input = el.shadowRoot!.querySelector('input') as HTMLInputElement;
        const opened = fn();
        input.addEventListener('click', (e) =>
        {
            e.preventDefault();
            opened();
        });

        const zone = el.shadowRoot!.querySelector('.zone') as HTMLElement;
        await expect(zone).toHaveAttribute('tabindex', '0');
        zone.focus();

        await userEvent.keyboard('{Enter}');
        await userEvent.keyboard(' ');
        await expect(opened).toHaveBeenCalledTimes(2);
    }
};

export const InForm: Story = {
    name: 'In a form',
    parameters: {
        controls: { disable: true },
        docs: {
            source: {
                code: [
                    '<form>',
                    '    <onyks-file-upload name="attachments" multiple required></onyks-file-upload>',
                    '    <onyks-button type="submit">Send</onyks-button>',
                    '</form>'
                ].join('\n')
            }
        }
    },
    render: () => html`
        <form
            style="display: grid; gap: 12px; max-width: 480px; justify-items: start;"
            @submit=${(e: SubmitEvent) =>
            {
                e.preventDefault();
                const form = e.target as HTMLFormElement;
                form.dataset.submitted = JSON.stringify(new FormData(form).getAll('attachments').map((f) => (f as File).name));
            }}
        >
            <onyks-file-upload style="justify-self: stretch;" name="attachments" multiple required></onyks-file-upload>
            <onyks-button type="submit">Send</onyks-button>
        </form>
    `,
    play: async ({ canvasElement }) =>
    {
        const form = canvasElement.querySelector('form')!;
        const el = uploadIn(canvasElement);

        await expect(form.checkValidity()).toBe(false);

        el.addFiles([file('a.txt', 'text/plain'), file('b.txt', 'text/plain')]);
        await userEvent.click(canvasElement.querySelector('onyks-button')!);
        await waitFor(() => expect(JSON.parse(form.dataset.submitted ?? '[]')).toEqual(['a.txt', 'b.txt']));
    }
};
