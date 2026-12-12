import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import { paginationItems, type OnyksPaginationNav } from '../components/pagination-nav';
import { withScript } from './source';

type PaginationArgs = {
    page: number;
    total: number;
    siblings: number;
    boundaries: number;
    size: string;
    variant: string;
    compact: boolean;
    'no-first-last': boolean;
    disabled: boolean;
    onChange: (e: Event) => void;
};

const meta: Meta<PaginationArgs> = {
    title: 'ONYKS WebUI/Pagination Nav',
    component: 'onyks-pagination-nav',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-pagination-nav
            page=${a.page}
            total=${a.total}
            siblings=${a.siblings}
            boundaries=${a.boundaries}
            size=${a.size}
            variant=${a.variant}
            ?compact=${a.compact}
            ?no-first-last=${a['no-first-last']}
            ?disabled=${a.disabled}
            @change=${(e: CustomEvent) =>
            {
                // eslint-disable-next-line no-console
                console.log('change', e.detail);
                a.onChange(e);
            }}
        ></onyks-pagination-nav>
    `,
    argTypes: {
        page: { description: 'Current page, from 1.', control: { type: 'number', min: 1 }, table: { category: 'properties' } },
        total: { description: 'Number of pages.', control: { type: 'number', min: 0 }, table: { category: 'properties' } },
        siblings: { description: 'Pages shown on each side of the current one.', control: { type: 'number', min: 0, max: 5 }, table: { category: 'properties' } },
        boundaries: { description: 'Pages always shown at the start and the end.', control: { type: 'number', min: 0, max: 5 }, table: { category: 'properties' } },
        size: { control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        variant: { description: '`default` (bordered buttons) or `ghost` (only the current page is filled).', control: { type: 'select' }, options: ['default', 'ghost'], table: { category: 'properties' } },
        compact: { description: 'Arrows and "page / total" only, e.g. for mobile.', control: 'boolean', table: { category: 'properties' } },
        'no-first-last': { description: 'Hide the first / last page buttons.', control: 'boolean', table: { category: 'properties' } },
        disabled: { control: 'boolean', table: { category: 'properties' } },
        onChange: { name: 'change', description: 'The user picked a page. `detail: { page, previous }`. Cancelable: prevent it to stay on the current page.', table: { category: 'events' } }
    },
    args: {
        page: 6,
        total: 20,
        siblings: 1,
        boundaries: 1,
        size: 'm',
        variant: 'default',
        compact: false,
        'no-first-last': false,
        disabled: false,
        onChange: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
Page navigation for lists and tables. Long ranges are shortened with "…", and the number of buttons stays the same while paging, so nothing jumps under the cursor.
It is a \`<nav>\` landmark; the current page has \`aria-current="page"\`. Button labels for screen readers can be translated with the \`labels\` property.
`
            },
            source: {
                transform: (code: string) => withScript(code, [
                    'document.querySelector(\'onyks-pagination-nav\').addEventListener(\'change\', (e) =>',
                    '{',
                    '    loadPage(e.detail.page); // your data source',
                    '});'
                ])
            }
        }
    }
};

export default meta;
type Story = StoryObj<PaginationArgs>;

const navIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-pagination-nav') as OnyksPaginationNav;
const pageButton = (el: OnyksPaginationNav, label: string) => el.shadowRoot!.querySelector(`[aria-label="${label}"]`) as HTMLButtonElement;

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const el = navIn(canvasElement);
        await expect(pageButton(el, 'Page 6')).toHaveAttribute('aria-current', 'page');

        await userEvent.click(pageButton(el, 'Next page'));
        await expect(el.page).toBe(7);
        await expect(args.onChange).toHaveBeenCalledTimes(1);
        await expect((args.onChange as ReturnType<typeof fn>).mock.lastCall?.[0].detail).toEqual({ page: 7, previous: 6 });

        await userEvent.click(pageButton(el, 'Last page'));
        await expect(el.page).toBe(20);
        await expect(pageButton(el, 'Next page')).toBeDisabled();

        el.page = args.page;
        (args.onChange as ReturnType<typeof fn>).mockClear();
    }
};

export const ManyPages: Story = {
    name: 'Many pages',
    args: { page: 50, total: 100, siblings: 2 },
    play: async () =>
    {
        await expect(paginationItems(50, 100, 2, 1)).toEqual([1, 'gap-start', 48, 49, 50, 51, 52, 'gap-end', 100]);
        await expect(paginationItems(1, 100, 2, 1)).toEqual([1, 2, 3, 4, 5, 6, 7, 'gap-end', 100]);
        await expect(paginationItems(3, 4, 1, 1)).toEqual([1, 2, 3, 4]);
    }
};

export const FewPages: Story = {
    name: 'Few pages',
    args: { page: 2, total: 4, 'no-first-last': true }
};

export const Compact: Story = {
    args: { compact: true, 'no-first-last': true }
};

export const Ghost: Story = {
    args: { variant: 'ghost' }
};

export const Sizes: Story = {
    parameters: { controls: { include: ['variant'] } },
    render: (a) => html`
        <div style="display: grid; gap: 16px;">
            ${OnyksSchemas.size.map((size) => html`
                <onyks-pagination-nav page="3" total="10" size=${size} variant=${a.variant}></onyks-pagination-nav>
            `)}
        </div>
    `
};

const ITEMS = Array.from({ length: 47 }, (_, i) => `Order #${1000 + i}`);
const PER_PAGE = 5;

export const WithList: Story = {
    name: 'Paging a list',
    parameters: {
        controls: { include: ['size', 'variant'] },
        docs: {
            description: { story: 'The `change` event shows the right slice of the data.' },
            source: {
                transform: (code: string) => withScript(code, [
                    'const items = [/* … 47 orders … */];',
                    'const perPage = 5;',
                    'const list = document.querySelector(\'ul\');',
                    'const nav = document.querySelector(\'onyks-pagination-nav\');',
                    '',
                    'const show = (page) => list.replaceChildren(...items',
                    '    .slice((page - 1) * perPage, page * perPage)',
                    '    .map((item) => Object.assign(document.createElement(\'li\'), { textContent: item })));',
                    '',
                    'nav.total = Math.ceil(items.length / perPage);',
                    'nav.addEventListener(\'change\', (e) => show(e.detail.page));',
                    'show(1);'
                ])
            }
        }
    },
    render: (a) =>
    {
        const slice = (page: number) => ITEMS.slice((page - 1) * PER_PAGE, page * PER_PAGE);
        const show = (list: HTMLElement, page: number) => list.replaceChildren(...slice(page).map((item) => Object.assign(document.createElement('li'), { textContent: item })));

        return html`
            <div style="display: grid; gap: 12px; justify-items: start;">
                <ul style="margin: 0; padding-left: 1.2em; min-height: 7.5em; line-height: 1.5;">
                    ${slice(1).map((item) => html`<li>${item}</li>`)}
                </ul>
                <onyks-pagination-nav
                    total=${Math.ceil(ITEMS.length / PER_PAGE)}
                    size=${a.size}
                    variant=${a.variant}
                    @change=${(e: CustomEvent) => show((e.target as HTMLElement).previousElementSibling as HTMLElement, e.detail.page)}
                ></onyks-pagination-nav>
            </div>
        `;
    },
    play: async ({ canvasElement }) =>
    {
        const el = navIn(canvasElement);
        await userEvent.click(pageButton(el, 'Page 2'));
        await waitFor(() => expect(canvasElement.querySelector('li')).toHaveTextContent('Order #1005'));
        await waitFor(() => expect(el.shadowRoot!.activeElement).toBe(pageButton(el, 'Page 2')));
    }
};

export const PreventChange: Story = {
    name: 'Preventing a change',
    parameters: {
        controls: { disable: true },
        docs: {
            description: { story: 'Cancel `change`, e.g. while data is still loading or a form has unsaved changes. Here pages above 5 are blocked.' },
            source: {
                transform: (code: string) => withScript(code, [
                    'document.querySelector(\'onyks-pagination-nav\').addEventListener(\'change\', (e) =>',
                    '{',
                    '    if (e.detail.page > 5)',
                    '    {',
                    '        e.preventDefault();',
                    '    }',
                    '});'
                ])
            }
        }
    },
    render: () => html`
        <onyks-pagination-nav
            page="4"
            total="10"
            @change=${(e: CustomEvent) =>
            {
                if (e.detail.page > 5)
                {
                    e.preventDefault();
                }
            }}
        ></onyks-pagination-nav>
    `,
    play: async ({ canvasElement }) =>
    {
        const el = navIn(canvasElement);
        await userEvent.click(pageButton(el, 'Next page'));
        await expect(el.page).toBe(5);
        await userEvent.click(pageButton(el, 'Next page'));
        await expect(el.page).toBe(5);
    }
};
