import { html, nothing } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksAvatar } from '../components/avatar';

type AvatarArgs = {
    src: string;
    alt: string;
    emoji: string;
    size: string;
    shape: string;
};

const SHREK = 'https://static.wikia.nocookie.net/dreamworks/images/6/67/Shrek_Profile.jpg/revision/latest/thumbnail/width/360/height/360?cb=20231223041813';

const code = (a: Partial<AvatarArgs>) =>
{
    const attrs = [
        a.src ? `src="${a.src}"` : '',
        a.alt ? `alt="${a.alt}"` : '',
        a.emoji ? `emoji="${a.emoji}"` : '',
        a.size && a.size !== 'm' ? `size="${a.size}"` : '',
        a.shape && a.shape !== 'circle' ? `shape="${a.shape}"` : ''
    ].filter(Boolean).join(' ');

    return `<onyks-avatar${attrs ? ' ' + attrs : ''}></onyks-avatar>`;
};

const meta: Meta<AvatarArgs> = {
    title: 'ONYKS WebUI/Avatar',
    component: 'onyks-avatar',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-avatar
            src=${a.src || nothing}
            alt=${a.alt || nothing}
            emoji=${a.emoji || nothing}
            size=${a.size}
            shape=${a.shape}
        ></onyks-avatar>
    `,
    argTypes: {
        src: { description: 'Image address.', control: 'text', table: { category: 'properties' } },
        alt: { description: 'Image description for screen readers, e.g. the person\'s name.', control: 'text', table: { category: 'properties' } },
        emoji: { description: 'Emoji (or initials) shown when there is no image, or it fails to load. Without it a person icon is shown.', control: 'text', table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        shape: { control: { type: 'select' }, options: ['circle', 'square'], table: { category: 'properties' } }
    },
    args: {
        src: '',
        alt: '',
        emoji: '',
        size: 'm',
        shape: 'circle'
    },
    parameters: {
        docs: {
            description: {
                component: 'A user picture: an image, or else an emoji, or else a person icon. If the image fails to load, the emoji or icon is shown instead.'
            },
            source: {
                transform: (_c: string, ctx: { args: AvatarArgs }) => code(ctx.args)
            }
        }
    }
};

export default meta;
type Story = StoryObj<AvatarArgs>;

export const Image: Story = {
    args: { src: SHREK, alt: 'Shrek', size: 'xl' }
};

export const Emoji: Story = {
    args: { emoji: '😍', size: 'l' }
};

export const Fallback: Story = {
    name: 'Image that fails to load',
    args: { src: 'https://example.invalid/missing.jpg', emoji: '🧅', size: 'l' },
    parameters: { docs: { description: { story: 'The image cannot load, so the emoji is shown. Without `emoji` you get a person icon.' } } },
    play: async ({ canvasElement }) =>
    {
        const avatar = canvasElement.querySelector('onyks-avatar') as OnyksAvatar;
        await waitFor(() => expect(avatar.shadowRoot!.querySelector('img')).toBeNull(), { timeout: 5000 });
        await expect(avatar.shadowRoot!.querySelector('[part="fallback"]')).toHaveTextContent('🧅');
    }
};

const ALL = [
    { src: SHREK, alt: 'Shrek' },
    { emoji: '🫏' },
    {}
];

export const SizesAndShapes: Story = {
    name: 'Sizes and shapes',
    parameters: {
        controls: { disable: true },
        docs: {
            source: {
                code: OnyksSchemas.size.map((size) => code({ src: SHREK, alt: 'Shrek', size })).join('\n')
                    + '\n' + code({ src: SHREK, alt: 'Shrek', shape: 'square', size: 'l' })
            }
        }
    },
    render: () => html`
        <div style="display: grid; gap: 16px;">
            ${['circle', 'square'].map((shape) => html`
                <div style="display: flex; gap: 12px; align-items: center;">
                    ${OnyksSchemas.size.map((size) => ALL.map((a) => html`
                        <onyks-avatar src=${a.src ?? nothing} alt=${a.alt ?? nothing} emoji=${a.emoji ?? nothing} size=${size} shape=${shape}></onyks-avatar>
                    `))}
                </div>
            `)}
        </div>
    `
};
