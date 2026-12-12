// "Show code" = the HTML the story really rendered, tidied up:
// attributes equal to the element's defaults are dropped, `x=""` becomes `x`, and it is indented.

const INDENT = '    ';
const MAX_LINE = 120;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'pre', 'textarea']);
const PHRASING = new Set(['a', 'abbr', 'b', 'br', 'code', 'em', 'i', 'kbd', 'mark', 's', 'small', 'span', 'strong', 'sub', 'sup', 'u']);
const KEEP_EMPTY = new Set(['alt', 'value']);

type LitClass = CustomElementConstructor & { elementProperties?: Map<PropertyKey, { attribute?: string | boolean }> };

const defaultsCache = new Map<string, Map<string, unknown> | null>();

function defaultsOf(tag: string)
{
    if (!defaultsCache.has(tag))
    {
        const ctor = customElements.get(tag) as LitClass | undefined;
        let defaults: Map<string, unknown> | null = null;

        if (ctor?.elementProperties)
        {
            const el = document.createElement(tag) as unknown as Record<string, unknown>;
            defaults = new Map();

            for (const [prop, options] of ctor.elementProperties)
            {
                if (typeof prop === 'string' && options.attribute !== false)
                {
                    defaults.set(typeof options.attribute === 'string' ? options.attribute : prop.toLowerCase(), el[prop]);
                }
            }
        }

        defaultsCache.set(tag, defaults);
    }

    return defaultsCache.get(tag);
}

function isDefault(el: Element, attr: Attr)
{
    const defaults = defaultsOf(el.localName);

    if (!defaults?.has(attr.name))
    {
        return false;
    }

    const value = defaults.get(attr.name);

    if (typeof value === 'string' || typeof value === 'number')
    {
        return String(value) === attr.value;
    }

    if (value === true)
    {
        return attr.value === 'true';
    }

    return (value === undefined || value === null) && attr.value === '';
}

const escapeText = (text: string) => text.replace(/&(?=#?\w+;)/g, '&amp;').replace(/</g, '&lt;');
const escapeAttr = (text: string) => text.replace(/&(?=#?\w+;)/g, '&amp;').replace(/"/g, '&quot;');

function attributes(el: Element)
{
    return Array.from(el.attributes)
        .filter((a) => !isDefault(el, a))
        .map((a) => (a.value === '' && !KEEP_EMPTY.has(a.name) ? a.name : `${a.name}="${escapeAttr(a.value)}"`));
}

const openTag = (el: Element) =>
{
    const attrs = attributes(el);
    return `<${el.localName}${attrs.length ? ' ' + attrs.join(' ') : ''}>`;
};

function dedent(text: string)
{
    const lines = text.replace(/^\n+|\s+$/g, '').split('\n');
    const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)![0].length));
    return lines.map((l) => l.slice(indent));
}

// text with <b>, <code>… inside stays on one line
function inline(node: Node): string
{
    if (node.nodeType === Node.TEXT_NODE)
    {
        return escapeText((node.textContent ?? '').replace(/\s+/g, ' '));
    }

    if (node.nodeType !== Node.ELEMENT_NODE)
    {
        return '';
    }

    const el = node as Element;
    return VOID.has(el.localName)
        ? openTag(el).replace(/>$/, ' />')
        : openTag(el) + Array.from(el.childNodes).map(inline).join('') + `</${el.localName}>`;
}

const isPhrasing = (nodes: Node[]) =>
    nodes.some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim())
    && nodes.every((n) => n.nodeType !== Node.ELEMENT_NODE || PHRASING.has((n as Element).localName));

function print(node: Node, depth: number): string[]
{
    const pad = INDENT.repeat(depth);

    if (node.nodeType === Node.TEXT_NODE)
    {
        const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
        return text ? [pad + escapeText(text)] : [];
    }

    if (node.nodeType !== Node.ELEMENT_NODE)
    {
        return [];
    }

    const el = node as Element;
    const tag = el.localName;
    const attrs = attributes(el);
    const oneLine = pad + openTag(el);
    const open = oneLine.length > MAX_LINE && attrs.length > 1
        ? [pad + `<${tag}`, ...attrs.map((a) => pad + INDENT + a), pad + '>']
        : [oneLine];
    const close = `</${tag}>`;
    const glue = (body: string) => [...open.slice(0, -1), open[open.length - 1] + body + close];

    if (VOID.has(tag))
    {
        open[open.length - 1] = open[open.length - 1].replace(/>$/, ' />').replace(/^(\s*) \/>$/, '$1/>');
        return open;
    }

    if (RAW.has(tag))
    {
        const raw = tag === 'pre' || tag === 'textarea' ? el.innerHTML : el.textContent ?? '';

        if (!raw.trim() || tag === 'pre' || tag === 'textarea')
        {
            return glue(raw.trim() ? raw : '');
        }

        return [...open, ...dedent(raw).map((l) => (l ? pad + INDENT + l : l)), pad + close];
    }

    const nodes = Array.from((el instanceof HTMLTemplateElement ? el.content : el).childNodes);

    if (isPhrasing(nodes))
    {
        const text = nodes.map(inline).join('').replace(/\s+/g, ' ').trim();
        const single = glue(text);
        return single.length === 1 && single[0].length <= MAX_LINE ? single : [...open, pad + INDENT + text, pad + close];
    }

    const children = nodes.flatMap((child) => print(child, depth + 1));
    return children.length ? [...open, ...children, pad + close] : glue('');
}

function parse(code: string)
{
    const template = document.createElement('template');
    template.innerHTML = code;
    return Array.from(template.content.childNodes);
}

export const prettySource = (code: string) => parse(code).flatMap((node) => print(node, 0)).join('\n');

export const jsString = (text: string) => '`' + text.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`';

const quote = (text: string) => `'${text.replace(/\\/g, '\\\\').replace(/'/g, '\\\'')}'`;

// a value written as a JS literal, e.g. for `element.content = …`
export function jsValue(value: unknown, depth = 0): string
{
    const pad = INDENT.repeat(depth);

    if (Array.isArray(value) || (value && typeof value === 'object'))
    {
        const isArray = Array.isArray(value);
        const items = isArray
            ? value.map((v) => jsValue(v, depth + 1))
            : Object.entries(value as object)
                .filter(([, v]) => v !== undefined)
                .map(([k, v]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : quote(k)}: ${jsValue(v, depth + 1)}`);
        const [open, close] = isArray ? ['[', ']'] : ['{ ', ' }'];

        if (!items.length)
        {
            return isArray ? '[]' : '{}';
        }

        const flat = open + items.join(', ') + close;

        return pad.length + flat.length <= MAX_LINE && !flat.includes('\n')
            ? flat
            : `${open.trim()}\n${items.map((i) => pad + INDENT + i).join(',\n')}\n${pad}${close.trim()}`;
    }

    return typeof value === 'string' ? quote(value) : String(value);
}

// indents a script, but not the lines inside a `template literal`
function indentScript(lines: string[])
{
    let inTemplate = false;

    return lines.map((line) =>
    {
        const out = inTemplate || !line ? line : INDENT + line;
        const ticks = (line.match(/(?<!\\)`/g) ?? []).length;
        inTemplate = ticks % 2 === 1 ? !inTemplate : inTemplate;
        return out;
    });
}

// Storybook may run the transform on code it already transformed, so an earlier <script> is dropped first
export function withScript(code: string, script: string[])
{
    const markup = parse(code).filter((n) => !(n instanceof HTMLScriptElement)).flatMap((node) => print(node, 0));
    const lines = script.flatMap((l) => l.split('\n'));
    const open = lines.some((l) => l.startsWith('import ')) ? '<script type="module">' : '<script>';
    return [...markup, '', open, ...indentScript(lines), '</script>'].join('\n');
}
