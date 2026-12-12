import { html } from 'lit';
import type { ArgTypes, Meta, StoryContext, StoryObj } from '@storybook/web-components';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { OnyksSchemas } from '../utils/schemas';
import type { OnyksTable, TableColumn, TableRow, TableSortDirection } from '../components/table';
import { jsValue, prettySource, withScript } from './source';

type TableArgs = {
    data: TableRow[];
    columns: TableColumn[];
    size: string;
    maxHeight: string;
    striped: boolean;
    emptyText: string;
    sortKey: string;
    sortDirection: TableSortDirection;
    expandable: boolean;
    rowExpanded: boolean;
    rowKey: string;
    scrollThreshold: number;
    onSort: (e: Event) => void;
    onCheckboxChange: (e: Event) => void;
    onRowToggle: (e: Event) => void;
    onScrollEnd: (e: Event) => void;
};

const logged = (name: string, handler: (e: Event) => void) => (e: Event) =>
{
    // eslint-disable-next-line no-console
    console.log(name, (e as CustomEvent).detail);
    handler(e);
};

const PRODUCTS: TableRow[] = [
    { selected: false, id: 'P-1001', name: 'Wireless mouse', category: 'Accessories', price: 24.9, stock: 120, status: 'In stock' },
    { selected: true, id: 'P-1002', name: 'Mechanical keyboard', category: 'Accessories', price: 89, stock: 35, status: 'In stock' },
    { selected: false, id: 'P-1003', name: '27" monitor', category: 'Displays', price: 249, stock: 8, status: 'Low stock' },
    { selected: false, id: 'P-1004', name: 'USB-C hub', category: 'Accessories', price: 39.5, stock: 0, status: 'Sold out' },
    { selected: false, id: 'P-1005', name: 'Laptop stand', category: 'Office', price: 32, stock: 54, status: 'In stock' }
];

const COLUMNS: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Product', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'stock', label: 'Stock', sortable: true, align: 'end' }
];

const ORDERS: TableRow[] = [
    {
        id: '1001456', name: 'Spring Season Gift', amount: '$250.00', date: '2025-02-14',
        items: [
            { id: 17890, item: 'Wireless headphones', amount: '$150.00', qty: 1 },
            { id: 17891, item: 'Heart shape ring', amount: '$100.00', qty: 1 }
        ]
    },
    {
        id: '1001457', name: 'Christmas Season Gift', amount: '$349.00', date: '2025-12-14',
        items: [
            { id: 17900, item: 'Chocolate giftbox', amount: '$150.00', qty: 1 },
            { id: 17901, item: 'Game console', amount: '$199.00', qty: 1 }
        ]
    },
    { id: '1001458', name: 'Birthday Gift', amount: '$200.00', date: '', items: [] }
];

const ORDER_COLUMNS: TableColumn[] = [
    { key: 'id', label: 'Order' },
    { key: 'name', label: 'Name' },
    { key: 'amount', label: 'Amount', align: 'end' },
    { key: 'date', label: 'Date' }
];

// "Show code": the markup of the story and a script doing what the story does in the preview
const EVENTS = [
    '',
    'for (const name of [\'sort\', \'checkbox-change\', \'row-toggle\', \'scroll-end\'])',
    '{',
    '    table.addEventListener(name, (e) => console.log(name, e.detail));',
    '}'
];

// only the fields the columns use
const dataLines = ({ columns, data }: TableArgs) =>
    [
        `table.columns = ${jsValue(columns)};`,
        `table.data = ${jsValue(data.map((row) => Object.fromEntries(columns.map((col) => [col.key, row[col.key]]))))};`
    ];

const tableScript = (code: string, lines: string[], imports: string[] = []) => withScript(code, [
    ...imports,
    'const table = document.querySelector(\'onyks-table\');',
    '',
    ...lines,
    ...EVENTS
]);

const dataScript = (code: string, { args }: StoryContext) => tableScript(code, dataLines(args as TableArgs));

// buttons above the table that call its methods
type DemoButton = { id: string; label: string; click: (table: OnyksTable, button: HTMLElement) => void };

const demoButtons = (buttons: DemoButton[]) => html`
    <div style="display: flex; gap: 8px; margin-bottom: 12px;">
        ${buttons.map((b) => html`
            <onyks-button
                id=${b.id}
                variant="outline"
                @click=${(e: Event) =>
                {
                    const button = e.currentTarget as HTMLElement;
                    b.click(button.parentElement!.nextElementSibling as OnyksTable, button);
                }}
            >${b.label}</onyks-button>
        `)}
    </div>
`;

const tableIn = (canvasElement: HTMLElement) => canvasElement.querySelector('onyks-table') as OnyksTable;
const bodyRows = (table: OnyksTable) => Array.from(table.shadowRoot!.querySelectorAll('onyks-row:not([header]):not(.empty)'));
const cellTexts = (table: OnyksTable, col: number) =>
    bodyRows(table).map((row) => row.querySelectorAll('onyks-col')[col].textContent!.trim());
const checkboxInput = (col: Element) =>
    col.shadowRoot!.querySelector('onyks-checkbox')!.shadowRoot!.querySelector('input') as HTMLInputElement;

// attributes, slots, methods and events of the elements used inside, shown in the table of the main element
const TABLE_PARTS: ArgTypes = {
    row_header: { name: 'header', description: 'The header row. It stays on top when the table scrolls.', control: false, table: { category: '<onyks-row>', type: { summary: 'attribute' } } },
    row_expanded: { name: 'expanded', description: 'The row is open and shows its details.', control: false, table: { category: '<onyks-row>', type: { summary: 'attribute' } } },
    row_details: { name: 'slot="details"', description: 'Put it on any element inside a row: that element is the row details, shown only when the row is open.', control: false, table: { category: '<onyks-row>', type: { summary: 'slot' } } },
    row_toggle: { name: 'toggle(expanded?)', description: 'Opens or closes the row. Without a value it switches.', control: false, table: { category: '<onyks-row>', type: { summary: 'method' } } },
    row_toggle_event: { name: 'row-toggle', description: 'The row was opened or closed. `detail: { expanded }`.', control: false, table: { category: '<onyks-row>', type: { summary: 'event' } } },
    col_header: { name: 'header', description: 'A header cell.', control: false, table: { category: '<onyks-col>', type: { summary: 'attribute' } } },
    col_align: { name: 'align', description: '`start` (default), `center` or `end`.', control: false, table: { category: '<onyks-col>', type: { summary: 'attribute' } } },
    col_size: { name: 'size', description: 'Text size of the cell: `s`, `m`, `l` or `xl`.', control: false, table: { category: '<onyks-col>', type: { summary: 'attribute' } } },
    col_hide: { name: 'hide', description: 'Hides the cell. Put it on the same column in the header and in every row.', control: false, table: { category: '<onyks-col>', type: { summary: 'attribute' } } },
    col_checkbox: { name: 'checkbox', description: 'The cell shows a checkbox; `checked` ticks it.', control: false, table: { category: '<onyks-col>', type: { summary: 'attribute' } } },
    col_label: { name: 'label', description: 'Name of the checkbox or the arrow for screen readers, e.g. `Select Wireless mouse`.', control: false, table: { category: '<onyks-col>', type: { summary: 'attribute' } } },
    col_expander: { name: 'expander', description: 'The arrow that opens the row. In the header row put an empty `<onyks-col header expander>` so the columns line up.', control: false, table: { category: '<onyks-col>', type: { summary: 'attribute' } } },
    col_checkbox_change: { name: 'checkbox-change', description: 'The checkbox of the cell was clicked. `detail: { checked }`.', control: false, table: { category: '<onyks-col>', type: { summary: 'event' } } }
};

const meta: Meta<TableArgs> = {
    title: 'ONYKS WebUI/Table',
    component: 'onyks-table',
    tags: ['autodocs'],
    render: (a) => html`
        <onyks-table
            .data=${a.data}
            .columns=${a.columns}
            size=${a.size}
            max-height=${a.maxHeight}
            ?striped=${a.striped}
            empty-text=${a.emptyText}
            sort-key=${a.sortKey}
            sort-direction=${a.sortDirection}
            ?expandable=${a.expandable}
            ?row-expanded=${a.rowExpanded}
            row-key=${a.rowKey}
            scroll-threshold=${a.scrollThreshold}
            @sort=${logged('sort', a.onSort)}
            @checkbox-change=${logged('checkbox-change', a.onCheckboxChange)}
            @row-toggle=${logged('row-toggle', a.onRowToggle)}
            @scroll-end=${logged('scroll-end', a.onScrollEnd)}
        ></onyks-table>
    `,
    argTypes: {
        data: {
            description: 'The rows, set from JavaScript (`table.data = [...]`). Each object is one row; `true` / `false` values become checkboxes.',
            control: 'object',
            table: { category: 'properties', type: { summary: 'TableRow[]' } }
        },
        columns: {
            description: `
The columns, set from JavaScript (\`table.columns = [...]\`). Without them, every field of the first row becomes a column. Each column:

- \`key\` – field of the row shown in the column;
- \`label\` – header text (default: the key);
- \`sortable\` – the header becomes a button that sorts the rows;
- \`align\` – \`start\`, \`center\` or \`end\` (use \`end\` for numbers);
- \`width\` – CSS grid width, e.g. \`'120px'\` or \`'1fr'\`;
- \`render(value, row, index)\` – your own cell content, e.g. a tag or a formatted price;
- \`hidden\` – not shown in the table, still shown in the row details;
- \`details: false\` – left out of the default row details.
`,
            control: 'object',
            table: { category: 'properties', type: { summary: 'TableColumn[]' } }
        },
        size: { description: 'Text size.', control: { type: 'select' }, options: OnyksSchemas.size, table: { category: 'properties' } },
        maxHeight: { name: 'max-height', description: 'Highest the table can be, e.g. `300px`. Taller tables scroll and the header stays on top.', control: 'text', table: { category: 'properties' } },
        striped: { description: 'Every other row has a darker background.', control: 'boolean', table: { category: 'properties' } },
        emptyText: { name: 'empty-text', description: 'Text shown when there are no rows.', control: 'text', table: { category: 'properties' } },
        sortKey: { name: 'sort-key', description: 'Column the rows are sorted by. Empty – the order of `data`. Changes when a sortable header is clicked; you can also call `table.sort(key, direction)`.', control: 'text', table: { category: 'properties' } },
        sortDirection: { name: 'sort-direction', control: { type: 'inline-radio' }, options: ['asc', 'desc'], table: { category: 'properties' } },
        expandable: { description: 'Each row gets an arrow that opens its details. By default the details list all fields; set `expandedTemplate` for your own content and `canExpand` to choose which rows can open.', control: 'boolean', table: { category: 'properties' } },
        rowExpanded: { name: 'row-expanded', description: 'All rows start open.', control: 'boolean', table: { category: 'properties' } },
        rowKey: { name: 'row-key', description: 'Field that is unique for each row. The table uses it to remember which rows are open after the data or the order changes.', control: 'text', table: { category: 'properties' } },
        scrollThreshold: { name: 'scroll-threshold', description: 'How many pixels before the bottom `scroll-end` is sent.', control: { type: 'number', min: 0 }, table: { category: 'properties' } },
        onSort: { name: 'sort', description: 'A sortable header was clicked. `detail: { key, direction }`. Call `e.preventDefault()` to sort the data yourself, e.g. on the server.', table: { category: 'events' } },
        onCheckboxChange: { name: 'checkbox-change', description: 'A checkbox was clicked; `data` is already updated. `detail: { all, key, checked, rowIndex, row }` (`all: true` for the header checkbox, without `rowIndex` and `row`).', table: { category: 'events' } },
        onRowToggle: { name: 'row-toggle', description: 'A row was opened or closed. `detail: { rowIndex, row, expanded }`.', table: { category: 'events' } },
        onScrollEnd: { name: 'scroll-end', description: 'The table was scrolled to the bottom – a good moment to load more rows.', table: { category: 'events' } },
        ...TABLE_PARTS
    },
    args: {
        data: PRODUCTS,
        columns: COLUMNS,
        size: 'm',
        maxHeight: '',
        striped: false,
        emptyText: 'No data',
        sortKey: '',
        sortDirection: 'asc',
        expandable: false,
        rowExpanded: false,
        rowKey: 'id',
        scrollThreshold: 0,
        onSort: fn(),
        onCheckboxChange: fn(),
        onRowToggle: fn(),
        onScrollEnd: fn()
    },
    parameters: {
        docs: {
            description: {
                component: `
A table for lists of records. It can be used in two ways:

- **from JavaScript** – set \`table.columns\` and \`table.data\` and the table builds the rows, with sorting, checkboxes and expandable rows;
- **in HTML** – write \`<onyks-row>\` (rows) and \`<onyks-col>\` (cells) yourself between the \`<onyks-table>\` tags.

Methods: \`sort(key, direction)\`, \`getSelectedRows(key = 'selected')\`, \`setColumnVisibility(key, hidden)\`, \`toggleRow(index, expanded?)\`, \`isRowExpanded(index)\`, \`expandAll()\`, \`collapseAll()\`, \`renderDefaultDetails(row)\` and \`refresh()\`.
`
            },
            source: { transform: dataScript }
        }
    }
};

export default meta;
type Story = StoryObj<TableArgs>;

export const Base: Story = {
    play: async ({ canvasElement, args }) =>
    {
        const table = tableIn(canvasElement);
        await expect(table).toHaveRole('table');
        await waitFor(() => expect(bodyRows(table)).toHaveLength(5));

        const stockHeader = table.shadowRoot!.querySelectorAll('onyks-col[header]')[3];
        await expect(stockHeader).toHaveAttribute('aria-sort', 'none');

        await userEvent.click(stockHeader.querySelector('button')!);
        await expect(args.onSort).toHaveBeenLastCalledWith(expect.objectContaining({ detail: { key: 'stock', direction: 'asc' } }));
        await waitFor(() => expect(cellTexts(table, 3)).toEqual(['0', '8', '35', '54', '120']));
        await expect(stockHeader).toHaveAttribute('aria-sort', 'ascending');

        await userEvent.click(stockHeader.querySelector('button')!);
        await waitFor(() => expect(cellTexts(table, 3)).toEqual(['120', '54', '35', '8', '0']));
        await expect(stockHeader).toHaveAttribute('aria-sort', 'descending');

        table.sort('');
        (args.onSort as ReturnType<typeof fn>).mockClear();
    }
};

export const Sorted: Story = {
    name: 'Sorted from the start',
    args: { sortKey: 'name', sortDirection: 'desc' },
    parameters: {
        docs: {
            description: { story: 'Set `sort-key` and `sort-direction` to show the rows sorted. Text is compared like people read it (`Item 2` before `Item 10`), empty values go last.' }
        }
    }
};

export const Selection: Story = {
    name: 'Selecting rows',
    args: {
        columns: [{ key: 'selected', label: 'Select' }, ...COLUMNS.slice(1)]
    },
    parameters: {
        docs: {
            description: { story: 'A column with `true` / `false` values becomes checkboxes, with a "select all" checkbox in the header. `getSelectedRows()` returns the checked rows.' },
            source: {
                transform: (code: string, { args }: StoryContext) => tableScript(code, [
                    ...dataLines(args as TableArgs),
                    '',
                    'document.querySelector(\'#log-selected\').addEventListener(\'click\', () =>',
                    '{',
                    '    console.log(\'selected rows\', table.getSelectedRows());',
                    '});'
                ])
            }
        }
    },
    render: (a, ctx) => html`
        ${demoButtons([
            {
                id: 'log-selected',
                label: 'Log selected rows',
                click: (table) =>
                {
                    // eslint-disable-next-line no-console
                    console.log('selected rows', table.getSelectedRows());
                }
            }
        ])}
        ${meta.render!(a, ctx)}
    `,
    play: async ({ canvasElement, args }) =>
    {
        const table = tableIn(canvasElement);
        await waitFor(() => expect(bodyRows(table)).toHaveLength(5));
        const header = table.shadowRoot!.querySelector('onyks-col[header][checkbox]')!;

        await expect(checkboxInput(header).indeterminate).toBe(true);
        await expect(checkboxInput(header)).toHaveAccessibleName('Select');

        await userEvent.click(checkboxInput(header));
        await expect(args.onCheckboxChange).toHaveBeenLastCalledWith(expect.objectContaining({ detail: { all: true, key: 'selected', checked: true } }));
        await waitFor(() => expect(table.getSelectedRows()).toHaveLength(5));

        const firstRowBox = checkboxInput(bodyRows(table)[0].querySelector('onyks-col[checkbox]')!);
        await expect(firstRowBox).toHaveAccessibleName('Select row 1');
        await userEvent.click(firstRowBox);
        await waitFor(() => expect(table.getSelectedRows()).toHaveLength(4));
        await expect(checkboxInput(header).indeterminate).toBe(true);
        (args.onCheckboxChange as ReturnType<typeof fn>).mockClear();
    }
};

const STATUS_COLORS: Record<string, string> = { 'In stock': 'success', 'Low stock': 'warning', 'Sold out': 'error' };
const price = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const CustomCells: Story = {
    name: 'Custom cells',
    args: {
        striped: true,
        columns: [
            { key: 'name', label: 'Product', sortable: true, width: '1fr' },
            { key: 'price', label: 'Price', sortable: true, align: 'end', render: (value) => price.format(value as number) },
            { key: 'stock', label: 'Stock', sortable: true, align: 'end' },
            {
                key: 'status',
                label: 'Status',
                align: 'center',
                render: (value) => html`<onyks-tag size="s" variant="soft" background=${STATUS_COLORS[value as string]}>${value}</onyks-tag>`
            }
        ]
    },
    parameters: {
        controls: { exclude: ['columns'] },
        docs: {
            description: { story: '`render(value, row, index)` returns the content of a cell: text, an element or a Lit `html` template. Sorting still uses the raw value, so prices sort as numbers. `align: \'end\'` lines numbers up on the right.' },
            source: {
                transform: (code: string) => tableScript(code, [
                    'const price = new Intl.NumberFormat(\'en-US\', { style: \'currency\', currency: \'USD\' });',
                    'const colors = { \'In stock\': \'success\', \'Low stock\': \'warning\', \'Sold out\': \'error\' };',
                    '',
                    'table.columns = [',
                    '    { key: \'name\', label: \'Product\', sortable: true, width: \'1fr\' },',
                    '    { key: \'price\', label: \'Price\', sortable: true, align: \'end\', render: (value) => price.format(value) },',
                    '    { key: \'stock\', label: \'Stock\', sortable: true, align: \'end\' },',
                    '    {',
                    '        key: \'status\',',
                    '        label: \'Status\',',
                    '        align: \'center\',',
                    '        render: (value) => html`<onyks-tag size="s" variant="soft" background=${colors[value]}>${value}</onyks-tag>`',
                    '    }',
                    '];',
                    `table.data = ${jsValue(PRODUCTS.map(({ name, price: p, stock, status }) => ({ name, price: p, stock, status })))};`
                ], ['import { html } from \'lit\';', ''])
            }
        }
    },
    play: async ({ canvasElement }) =>
    {
        const table = tableIn(canvasElement);
        await waitFor(() => expect(cellTexts(table, 1)[0]).toBe('$24.90'));
        await expect(bodyRows(table)[0].querySelector('onyks-tag')).toHaveTextContent('In stock');
    }
};

export const Sizes: Story = {
    parameters: {
        controls: { include: ['striped'] },
        docs: {
            source: {
                transform: (code: string) => withScript(code, [
                    'document.querySelectorAll(\'onyks-table\').forEach((table) =>',
                    '{',
                    ...[`table.columns = ${jsValue(COLUMNS)};`, `table.data = ${jsValue(PRODUCTS.slice(0, 2).map((row) => Object.fromEntries(COLUMNS.map((col) => [col.key, row[col.key]]))))};`]
                        .flatMap((line) => line.split('\n').map((l) => '    ' + l)),
                    '});'
                ])
            }
        }
    },
    render: (a) => html`
        <div style="display: flex; flex-direction: column; gap: 16px;">
            ${OnyksSchemas.size.map((size) => html`
                <onyks-table size=${size} ?striped=${a.striped} .data=${PRODUCTS.slice(0, 2)} .columns=${COLUMNS}></onyks-table>
            `)}
        </div>
    `
};

export const HiddenColumns: Story = {
    name: 'Hiding columns',
    args: {
        columns: [
            { key: 'id', label: 'ID', hidden: true },
            ...COLUMNS.slice(1),
            { key: 'status', label: 'Status' }
        ]
    },
    parameters: {
        docs: {
            description: { story: '`hidden: true` hides a column from the start. `table.setColumnVisibility(key, hidden)` hides or shows it later – here the button toggles **Category**.' },
            source: {
                transform: (code: string, { args }: StoryContext) => tableScript(code, [
                    ...dataLines(args as TableArgs),
                    '',
                    'const button = document.querySelector(\'#toggle-category\');',
                    '',
                    'button.addEventListener(\'click\', () =>',
                    '{',
                    '    const hide = button.dataset.hidden !== \'true\';',
                    '    table.setColumnVisibility(\'category\', hide);',
                    '    button.dataset.hidden = String(hide);',
                    '    button.textContent = hide ? \'Show category\' : \'Hide category\';',
                    '});'
                ])
            }
        }
    },
    render: (a, ctx) => html`
        ${demoButtons([
            {
                id: 'toggle-category',
                label: 'Hide category',
                click: (table, button) =>
                {
                    const hide = button.dataset.hidden !== 'true';
                    table.setColumnVisibility('category', hide);
                    button.dataset.hidden = String(hide);
                    button.textContent = hide ? 'Show category' : 'Hide category';
                    // eslint-disable-next-line no-console
                    console.log('category hidden', hide);
                }
            }
        ])}
        ${meta.render!(a, ctx)}
    `,
    play: async ({ canvasElement }) =>
    {
        const table = tableIn(canvasElement);
        const headers = () => Array.from(table.shadowRoot!.querySelectorAll('onyks-col[header]')).map((c) => c.textContent!.replace(/[-]/g, '').trim());
        await waitFor(() => expect(headers()).toEqual(['Product', 'Category', 'Stock', 'Status']));

        const button = canvasElement.querySelector('onyks-button')!;
        await userEvent.click(button);
        await waitFor(() => expect(headers()).toEqual(['Product', 'Stock', 'Status']));
        await userEvent.click(button);
        await waitFor(() => expect(headers()).toEqual(['Product', 'Category', 'Stock', 'Status']));
    }
};

export const Expandable: Story = {
    name: 'Expandable rows',
    args: {
        expandable: true,
        columns: [
            { key: 'id', label: 'ID', hidden: true },
            { key: 'name', label: 'Product' },
            { key: 'category', label: 'Category', hidden: true },
            { key: 'stock', label: 'Stock', align: 'end' },
            { key: 'status', label: 'Status', details: false }
        ]
    },
    parameters: {
        docs: {
            description: { story: 'With `expandable` each row gets an arrow. An open row lists all its fields, hidden columns too (**ID**, **Category**); `details: false` leaves **Status** out. `expandAll()`, `collapseAll()` and `toggleRow(index)` open and close rows from code.' },
            source: {
                transform: (code: string, { args }: StoryContext) => tableScript(code, [
                    ...dataLines(args as TableArgs),
                    '',
                    'document.querySelector(\'#expand-all\').addEventListener(\'click\', () => table.expandAll());',
                    'document.querySelector(\'#collapse-all\').addEventListener(\'click\', () => table.collapseAll());'
                ])
            }
        }
    },
    render: (a, ctx) => html`
        ${demoButtons([
            { id: 'expand-all', label: 'Expand all', click: (table) => table.expandAll() },
            { id: 'collapse-all', label: 'Collapse all', click: (table) => table.collapseAll() }
        ])}
        ${meta.render!(a, ctx)}
    `,
    play: async ({ canvasElement, args }) =>
    {
        const table = tableIn(canvasElement);
        await waitFor(() => expect(bodyRows(table)).toHaveLength(5));

        const arrow = bodyRows(table)[0].querySelector('onyks-col[expander]')!.shadowRoot!.querySelector('button')!;
        await expect(arrow).toHaveAttribute('aria-expanded', 'false');
        await expect(arrow).toHaveAccessibleName('Expand row');

        await userEvent.click(arrow);
        await expect(args.onRowToggle).toHaveBeenLastCalledWith(expect.objectContaining({ detail: expect.objectContaining({ rowIndex: 0, expanded: true }) }));
        await waitFor(() => expect(arrow).toHaveAttribute('aria-expanded', 'true'));
        await expect(table.isRowExpanded(0)).toBe(true);
        await expect(bodyRows(table)[0].querySelector('[slot="details"]')).toHaveTextContent('P-1001');

        await userEvent.click(arrow);
        await waitFor(() => expect(table.isRowExpanded(0)).toBe(false));
        (args.onRowToggle as ReturnType<typeof fn>).mockClear();
    }
};

const orderItems = (row: TableRow) => html`
    <style>
        .items { width: 100%; border-collapse: collapse; }
        .items th, .items td { padding: 6px 12px; text-align: start; border-bottom: 1px solid var(--onyks-surface-1-border); }
        .items tr:last-child td { border-bottom: none; }
    </style>
    <table class="items">
        <thead><tr><th>#</th><th>Item</th><th>Amount</th><th>Qty</th></tr></thead>
        <tbody>
            ${row.items.map((item: TableRow) => html`<tr><td>${item.id}</td><td>${item.item}</td><td>${item.amount}</td><td>${item.qty}</td></tr>`)}
        </tbody>
    </table>
`;

export const CustomDetails: Story = {
    name: 'Custom row details',
    args: {
        data: ORDERS,
        columns: ORDER_COLUMNS,
        expandable: true,
        rowExpanded: true
    },
    parameters: {
        controls: { include: ['size', 'striped', 'expandable', 'rowExpanded', 'onRowToggle'] },
        docs: {
            description: { story: '`expandedTemplate(row, index)` decides what an open row shows – here the items of each order. `canExpand(row, index)` removes the arrow from orders without items (**Birthday Gift**). The details are inside the table\'s shadow DOM, so page CSS does not reach them: put the styles in the template.' },
            source: {
                transform: (code: string) => withScript(code, [
                    'import { html } from \'lit\';',
                    '',
                    'const table = document.querySelector(\'onyks-table\');',
                    '',
                    `table.columns = ${jsValue(ORDER_COLUMNS)};`,
                    `table.data = ${jsValue(ORDERS)};`,
                    '',
                    '// the details are inside the table\'s shadow DOM, so the styles go into the template',
                    'table.expandedTemplate = (row) => html`',
                    '        <style>',
                    '            .items { width: 100%; border-collapse: collapse; }',
                    '            .items th, .items td { padding: 6px 12px; text-align: start; border-bottom: 1px solid var(--onyks-surface-1-border); }',
                    '            .items tr:last-child td { border-bottom: none; }',
                    '        </style>',
                    '        <table class="items">',
                    '            <thead><tr><th>#</th><th>Item</th><th>Amount</th><th>Qty</th></tr></thead>',
                    '            <tbody>',
                    '                ${row.items.map((item) => html`<tr><td>${item.id}</td><td>${item.item}</td><td>${item.amount}</td><td>${item.qty}</td></tr>`)}',
                    '            </tbody>',
                    '        </table>',
                    '    `;',
                    'table.canExpand = (row) => row.items.length > 0;',
                    '',
                    'table.addEventListener(\'row-toggle\', (e) => console.log(\'row-toggle\', e.detail));'
                ])
            }
        }
    },
    render: (a) => html`
        <onyks-table
            .data=${a.data}
            .columns=${a.columns}
            .expandedTemplate=${orderItems}
            .canExpand=${(row: TableRow) => row.items.length > 0}
            size=${a.size}
            ?striped=${a.striped}
            ?expandable=${a.expandable}
            ?row-expanded=${a.rowExpanded}
            @row-toggle=${logged('row-toggle', a.onRowToggle)}
        ></onyks-table>
    `,
    play: async ({ canvasElement }) =>
    {
        const table = tableIn(canvasElement);
        await waitFor(() => expect(bodyRows(table)[0].querySelector('table.items')).not.toBeNull());
        await expect(bodyRows(table)[2].querySelector('onyks-col[expander]')).toBeNull();
    }
};

export const Empty: Story = {
    name: 'No rows',
    args: { data: [], emptyText: 'No products match your search.' },
    play: async ({ canvasElement }) =>
    {
        const table = tableIn(canvasElement);
        await waitFor(() => expect(table.shadowRoot!.querySelector('.empty')).toHaveTextContent('No products match your search.'));
    }
};

const manyRows = (from: number, count: number) => Array.from({ length: count }, (_, i) => (
    {
        id: `P-${2000 + from + i}`,
        name: `Product ${from + i + 1}`,
        category: ['Accessories', 'Displays', 'Office'][(from + i) % 3],
        stock: ((from + i) * 37) % 150
    }));

export const LoadMore: Story = {
    name: 'Loading more rows',
    args: {
        data: manyRows(0, 20),
        maxHeight: '260px',
        scrollThreshold: 40,
        onScrollEnd: fn((e: Event) =>
        {
            const table = e.target as OnyksTable;
            table.data = [...table.data, ...manyRows(table.data.length, 20)];
        })
    },
    parameters: {
        controls: { exclude: ['data', 'columns'] },
        docs: {
            description: { story: 'With `max-height` the table scrolls and the header stays on top. Near the bottom it sends `scroll-end` – here 20 more rows are added each time.' },
            source: {
                transform: (code: string) => tableScript(code, [
                    '// example rows; in an app, fetch them e.g. from a server',
                    'const makeRows = (from, count) => Array.from({ length: count }, (_, i) => (',
                    '{',
                    '    id: `P-${2000 + from + i}`,',
                    '    name: `Product ${from + i + 1}`,',
                    '    category: [\'Accessories\', \'Displays\', \'Office\'][(from + i) % 3],',
                    '    stock: ((from + i) * 37) % 150',
                    '}));',
                    '',
                    `table.columns = ${jsValue(COLUMNS)};`,
                    'table.data = makeRows(0, 20);',
                    '',
                    'table.addEventListener(\'scroll-end\', () =>',
                    '{',
                    '    table.data = [...table.data, ...makeRows(table.data.length, 20)];',
                    '});'
                ])
            }
        }
    }
};

export const HtmlMode: Story = {
    name: 'In HTML',
    parameters: {
        controls: { include: ['size', 'striped', 'maxHeight'] },
        docs: {
            description: { story: 'Write the rows yourself with `<onyks-row>` and `<onyks-col>`. The first row with `header` is the header and stays on top when scrolling. A cell with `checkbox` (and `checked`) shows a checkbox, `align` lines the text up and `hide` hides a cell – put it on the same column in every row.' },
            source: { transform: prettySource }
        }
    },
    render: (a) => html`
        <onyks-table size=${a.size} ?striped=${a.striped} max-height=${a.maxHeight}>
            <onyks-row header>
                <onyks-col header checkbox label="Select all rows"></onyks-col>
                <onyks-col header>Product</onyks-col>
                <onyks-col header hide>Internal note</onyks-col>
                <onyks-col header align="end">Stock</onyks-col>
            </onyks-row>
            <onyks-row>
                <onyks-col checkbox label="Select Wireless mouse"></onyks-col>
                <onyks-col>Wireless mouse</onyks-col>
                <onyks-col hide>Reorder in May</onyks-col>
                <onyks-col align="end">120</onyks-col>
            </onyks-row>
            <onyks-row>
                <onyks-col checkbox checked label="Select Mechanical keyboard"></onyks-col>
                <onyks-col>Mechanical keyboard</onyks-col>
                <onyks-col hide>—</onyks-col>
                <onyks-col align="end">35</onyks-col>
            </onyks-row>
        </onyks-table>
    `,
    play: async ({ canvasElement }) =>
    {
        const table = tableIn(canvasElement);
        await expect(table).toHaveRole('table');
        await expect(canvasElement.querySelectorAll('[role="row"]')).toHaveLength(3);
        await expect(canvasElement.querySelectorAll('[role="columnheader"]')).toHaveLength(4);
        await expect(checkboxInput(canvasElement.querySelectorAll('onyks-col[checkbox]')[1])).toHaveAccessibleName('Select Wireless mouse');
    }
};

export const HtmlExpandable: Story = {
    name: 'Expandable rows in HTML',
    parameters: {
        controls: { include: ['size', 'onRowToggle'] },
        docs: {
            description: {
                story: `
To make a row open in HTML:

1. add \`<onyks-col expander>\` – the arrow (and an empty \`<onyks-col header expander>\` in the header so the columns line up);
2. add any element with \`slot="details"\` – what shows when the row is open;
3. optionally add \`expanded\` to \`<onyks-row>\` so it starts open.

A row without details gets an empty \`<onyks-col>\` instead of the arrow. Here the details are in the page, so page CSS works on them. \`row.toggle()\` opens or closes a row from code.
`
            },
            source: {
                transform: (code: string) => withScript(code, [
                    'document.querySelector(\'onyks-table\').addEventListener(\'row-toggle\', (e) => console.log(\'row-toggle\', e.detail));'
                ])
            }
        }
    },
    render: (a) => html`
        <onyks-table size=${a.size} @row-toggle=${logged('row-toggle', a.onRowToggle)}>
            <onyks-row header>
                <onyks-col header expander></onyks-col>
                <onyks-col header>Order</onyks-col>
                <onyks-col header>Name</onyks-col>
                <onyks-col header align="end">Amount</onyks-col>
            </onyks-row>
            <onyks-row expanded>
                <onyks-col expander></onyks-col>
                <onyks-col>1001456</onyks-col>
                <onyks-col>Spring Season Gift</onyks-col>
                <onyks-col align="end">$250.00</onyks-col>
                <div slot="details"><strong>Items:</strong> Wireless headphones ($150.00), Heart shape ring ($100.00)</div>
            </onyks-row>
            <onyks-row>
                <onyks-col expander></onyks-col>
                <onyks-col>1001457</onyks-col>
                <onyks-col>Christmas Season Gift</onyks-col>
                <onyks-col align="end">$349.00</onyks-col>
                <div slot="details"><strong>Items:</strong> Chocolate giftbox ($150.00), Game console ($199.00)</div>
            </onyks-row>
            <onyks-row>
                <onyks-col></onyks-col>
                <onyks-col>1001458</onyks-col>
                <onyks-col>Birthday Gift</onyks-col>
                <onyks-col align="end">$200.00</onyks-col>
            </onyks-row>
        </onyks-table>
    `,
    play: async ({ canvasElement, args }) =>
    {
        const rows = canvasElement.querySelectorAll('onyks-row:not([header])');
        const arrow = rows[1].querySelector('onyks-col[expander]')!.shadowRoot!.querySelector('button')!;
        await expect(arrow).toHaveAttribute('aria-expanded', 'false');

        await userEvent.click(arrow);
        await waitFor(() => expect(rows[1]).toHaveAttribute('expanded'));
        await expect(arrow).toHaveAttribute('aria-expanded', 'true');
        await expect(args.onRowToggle).toHaveBeenCalledTimes(1);

        await userEvent.click(arrow);
        await waitFor(() => expect(rows[1]).not.toHaveAttribute('expanded'));
        (args.onRowToggle as ReturnType<typeof fn>).mockClear();
    }
};
