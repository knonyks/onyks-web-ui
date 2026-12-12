import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksTag } from '../components/tag';
import { withScript } from './source';

type TagArgs = {
    text: string;
    size: string;
    background: string;
    variant: string;
    icon: string;
    pill: boolean;
    closable: boolean;
    closeLabel: string;
    onClose: (e: Event) => void;
};

const logClose = (handler: (e: Event) => void) => (e: Event) =>
{
    // eslint-disable-next-line no-console
    console.log('close', (e.target as HTMLElement).textContent?.trim());
    handler(e);
};

const meta: Meta<TagArgs> = {
    title: 'ONYKS WebUI/Tag',
    component: 'onyks-tag',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-tag
            size=${a.size}
            background=${a.background}
            variant=${a.variant}
            icon=${a.icon}
            ?pill=${a.pill}
            ?closable=${a.closable}
            close-label=${a.closeLabel}
            @close=${logClose(a.onClose)}
        >${a.text}</onyks-tag>
    `,
    argTypes: {
        text: { description: 'The tag text (default slot). Long text is cut with an ellipsis.', control: 'text', table: { category: 'slots' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        background: { description: 'Colour of the tag.', control: { type: 'select' }, options: OnyksSchemas.background, table: { category: 'properties' } },
        variant: { description: '`solid` – filled, `soft` – light tint, `outline` – border only.', control: { type: 'select' }, options: ['solid', 'soft', 'outline'], table: { category: 'properties' } },
        icon: { description: 'Bootstrap Icons code point, e.g. `F5AF` ([tag-fill](https://icons.getbootstrap.com/icons/tag-fill/)). Empty – no icon.', control: 'text', table: { category: 'properties' } },
        pill: { description: 'Fully rounded ends.', control: 'boolean', table: { category: 'properties' } },
        closable: { description: 'Shows a remove button. It only sends `close`; remove the tag in your code.', control: 'boolean', table: { category: 'properties' } },
        closeLabel: { name: 'close-label', description: 'Accessible name of the remove button.', control: 'text', table: { category: 'properties' } },
        onClose: { name: 'close', description: 'The remove button was pressed.', table: { category: 'events' } }
    },
    args: {
        text: 'Design',
        size: 'm',
        background: 'accent',
        variant: 'solid',
        icon: '',
        pill: false,
        closable: false,
        closeLabel: 'Remove',
        onClose: fn()
    },
    parameters: {
        docs: {
            description: {
                component: 'A short label for a status, category or keyword. With `closable` it gets a remove button, e.g. for chosen filters.'
            }
        }
    }
};

export default meta;
type Story = StoryObj<TagArgs>;

export const Base: Story = {};

export const WithIcon: Story = {
    name: 'With an icon',
    args: { icon: 'F5AF', text: 'Release' }
};

export const Variants: Story = {
    parameters: { controls: { include: ['size', 'background', 'pill'] } },
    render: (a) => html`
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${['solid', 'soft', 'outline'].map((variant) => html`
                <onyks-tag size=${a.size} background=${a.background} variant=${variant} ?pill=${a.pill}>${variant}</onyks-tag>
            `)}
        </div>
    `
};

export const Colors: Story = {
    parameters: { controls: { include: ['size', 'variant', 'pill'] } },
    render: (a) => html`
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${OnyksSchemas.background.map((background) => html`
                <onyks-tag size=${a.size} background=${background} variant=${a.variant} ?pill=${a.pill}>${background}</onyks-tag>
            `)}
        </div>
    `
};

export const Sizes: Story = {
    parameters: { controls: { include: ['background', 'variant', 'closable'] } },
    render: (a) => html`
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
            ${OnyksSchemas.size.map((size) => html`
                <onyks-tag size=${size} background=${a.background} variant=${a.variant} ?closable=${a.closable}>Size ${size}</onyks-tag>
            `)}
        </div>
    `
};

export const Closable: Story = {
    name: 'Removable filters',
    parameters: {
        controls: { include: ['size', 'background', 'variant', 'pill'] },
        docs: {
            description: { story: 'Press × (or focus it and press Enter) to remove a filter.' },
            source: {
                transform: (code: string) => withScript(code, [
                    'document.querySelectorAll(\'onyks-tag\').forEach((tag) =>',
                    '{',
                    '    tag.addEventListener(\'close\', () => tag.remove());',
                    '});'
                ])
            }
        }
    },
    args: { variant: 'soft', pill: true },
    render: (a) => html`
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${['Poland', 'In stock', 'Under 100 zł', '4+ stars'].map((filter) => html`
                <onyks-tag
                    size=${a.size}
                    background=${a.background}
                    variant=${a.variant}
                    ?pill=${a.pill}
                    closable
                    close-label="Remove filter ${filter}"
                    @close=${(e: Event) =>
                    {
                        logClose(a.onClose)(e);
                        (e.target as HTMLElement).remove();
                    }}
                >${filter}</onyks-tag>
            `)}
        </div>
    `,
    play: async ({ canvasElement, args }) =>
    {
        const tag = canvasElement.querySelector('onyks-tag') as OnyksTag;
        const button = tag.shadowRoot!.querySelector('button')!;

        await expect(button).toHaveAccessibleName('Remove filter Poland');
        await userEvent.click(button);
        await expect(args.onClose).toHaveBeenCalledTimes(1);
        await expect(tag.isConnected).toBe(false);
        await expect(canvasElement.querySelectorAll('onyks-tag')).toHaveLength(3);
    }
};

export const LongText: Story = {
    name: 'Long text',
    args: { text: 'A very long tag text that does not fit in the box', closable: true },
    render: (a) => html`
        <div style="width: 200px; padding: 8px; border: 1px dashed var(--onyks-surface-1-border);">
            <onyks-tag background=${a.background} variant=${a.variant} ?closable=${a.closable}>${a.text}</onyks-tag>
        </div>
    `
};
