import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksLoadingBar } from '../components/loading-bar';

type BarArgs = {
    value: number;
    max: number;
    indeterminate: boolean;
    background: string;
    size: string;
    radius: string;
    striped: boolean;
    animated: boolean;
    'show-value': boolean;
    label: string;
    onComplete: (e: Event) => void;
};

const attrs = (a: BarArgs) => [
    a.indeterminate ? 'indeterminate' : `value="${a.value}"`,
    a.max !== 100 && !a.indeterminate ? `max="${a.max}"` : '',
    a.background !== 'accent' ? `background="${a.background}"` : '',
    a.size !== 'm' ? `size="${a.size}"` : '',
    a.radius !== 'xl' ? `radius="${a.radius}"` : '',
    a.striped ? 'striped' : '',
    a.striped && a.animated ? 'animated' : '',
    a['show-value'] && !a.indeterminate ? 'show-value' : '',
    a.label !== 'Progress' ? `label="${a.label}"` : ''
].filter(Boolean).join(' ');

const meta: Meta<BarArgs> = {
    title: 'ONYKS WebUI/Loading Bar',
    component: 'onyks-loading-bar',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-loading-bar
            value=${a.value}
            max=${a.max}
            ?indeterminate=${a.indeterminate}
            background=${a.background}
            size=${a.size}
            radius=${a.radius}
            ?striped=${a.striped}
            ?animated=${a.animated}
            ?show-value=${a['show-value']}
            label=${a.label}
            @complete=${(e: Event) =>
            {
                // eslint-disable-next-line no-console
                console.log('complete');
                a.onComplete(e);
            }}
        ></onyks-loading-bar>
    `,
    argTypes: {
        value: { description: 'Current progress, from 0 to `max`.', control: 'number', table: { category: 'properties' } },
        max: { description: 'Value that means 100%.', control: 'number', table: { category: 'properties' } },
        indeterminate: { description: 'Unknown progress: a moving bar instead of a value.', control: 'boolean', table: { category: 'properties' } },
        background: { description: 'Colour of the bar.', control: { type: 'select' }, options: OnyksSchemas.background, table: { category: 'properties' } },
        size: { description: 'Thickness: 4, 8, 12 or 16 px.', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        radius: { control: { type: 'select' }, options: OnyksSchemas.radius, table: { category: 'properties' } },
        striped: { description: 'Diagonal stripes.', control: 'boolean', table: { category: 'properties' } },
        animated: { description: 'Moves the stripes (needs `striped`).', control: 'boolean', table: { category: 'properties' } },
        'show-value': { description: 'Shows the percentage next to the bar.', control: 'boolean', table: { category: 'properties' } },
        label: { description: 'Accessible name, e.g. "Uploading photo.jpg".', control: 'text', table: { category: 'properties' } },
        onComplete: { name: 'complete', description: 'The value reached `max`.', table: { category: 'events' } }
    },
    args: {
        value: 60,
        max: 100,
        indeterminate: false,
        background: 'accent',
        size: 'm',
        radius: 'xl',
        striped: false,
        animated: false,
        'show-value': false,
        label: 'Progress',
        onComplete: fn()
    },
    parameters: {
        docs: {
            description: {
                component: 'A progress bar. It is exposed to screen readers as `role="progressbar"` with the current percentage. Use `indeterminate` when the progress is unknown.'
            },
            source: {
                transform: (_code: string, ctx: { args: BarArgs }) => `<onyks-loading-bar ${attrs(ctx.args)}></onyks-loading-bar>`
            }
        }
    }
};

export default meta;
type Story = StoryObj<BarArgs>;

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const el = canvasElement.querySelector('onyks-loading-bar') as OnyksLoadingBar;
        await expect(el).toHaveRole('progressbar');
        await expect(el).toHaveAttribute('aria-valuenow', '60');

        el.value = 100;
        await el.updateComplete;
        await expect(args.onComplete).toHaveBeenCalledTimes(1);

        el.value = 60;
        await el.updateComplete;
    }
};

export const WithValue: Story = {
    name: 'With value',
    args: { 'show-value': true, value: 42 }
};

export const Indeterminate: Story = {
    args: { indeterminate: true }
};

export const Striped: Story = {
    args: { striped: true, animated: true, size: 'l', background: 'green' }
};

export const Colors: Story = {
    parameters: { controls: { include: ['size', 'striped', 'animated'] } },
    render: (a) => html`
        <div style="display: grid; gap: 12px;">
            ${['accent', 'info', 'success', 'warning', 'error', 'gray'].map((bg, i) => html`
                <onyks-loading-bar value=${90 - i * 12} background=${bg} size=${a.size} ?striped=${a.striped} ?animated=${a.animated} label=${bg}></onyks-loading-bar>
            `)}
        </div>
    `
};

export const Sizes: Story = {
    parameters: { controls: { include: ['background', 'radius'] } },
    render: (a) => html`
        <div style="display: grid; gap: 12px;">
            ${OnyksSchemas.size.map((size) => html`
                <onyks-loading-bar value="60" size=${size} background=${a.background} radius=${a.radius} label=${size}></onyks-loading-bar>
            `)}
        </div>
    `
};

export const Simulation: Story = {
    parameters: {
        controls: { include: ['background', 'size', 'striped', 'animated'] },
        docs: {
            description: { story: 'Click the button to see the bar follow `value` and fire `complete` at the end.' },
            source: {
                code: [
                    '<onyks-loading-bar id="bar" value="0" show-value label="Downloading"></onyks-loading-bar>',
                    '',
                    '<script>',
                    '    const bar = document.querySelector(\'#bar\');',
                    '    const timer = setInterval(() => bar.value = Math.min(100, bar.value + 10), 300);',
                    '    bar.addEventListener(\'complete\', () =>',
                    '    {',
                    '        clearInterval(timer);',
                    '        bar.background = \'success\';',
                    '    });',
                    '</script>'
                ].join('\n')
            }
        }
    },
    args: { value: 0, 'show-value': true, label: 'Downloading' },
    render: (a) =>
    {
        let timer: ReturnType<typeof setInterval> | undefined;

        const start = (e: Event) =>
        {
            const bar = (e.target as HTMLElement).parentElement!.querySelector('onyks-loading-bar')!;
            clearInterval(timer);
            bar.background = a.background as OnyksLoadingBar['background'];
            bar.value = 0;
            timer = setInterval(() => (bar.value = Math.min(100, bar.value + Math.floor(Math.random() * 12) + 4)), 300);
        };

        const done = (e: Event) =>
        {
            clearInterval(timer);
            (e.target as OnyksLoadingBar).background = 'success';
            // eslint-disable-next-line no-console
            console.log('complete');
            a.onComplete(e);
        };

        return html`
            <div style="display: grid; gap: 12px; justify-items: start;">
                <onyks-loading-bar
                    value="0"
                    show-value
                    label=${a.label}
                    background=${a.background}
                    size=${a.size}
                    ?striped=${a.striped}
                    ?animated=${a.animated}
                    @complete=${done}
                ></onyks-loading-bar>
                <onyks-button size="s" @click=${start}>Start download</onyks-button>
            </div>
        `;
    },
    play: async ({ canvasElement, args }) =>
    {
        const bar = canvasElement.querySelector('onyks-loading-bar') as OnyksLoadingBar;
        (canvasElement.querySelector('onyks-button') as HTMLElement).click();
        await waitFor(() => expect(args.onComplete).toHaveBeenCalledTimes(1), { timeout: 10000 });
        await expect(bar.background).toBe('success');
    }
};
