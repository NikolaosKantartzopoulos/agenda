/**
 * Gemini puts formatting in text/html and extra blank lines in text/plain.
 * A markdown textarea only receives the plain half, which is why pasting into
 * Obsidian first straightens it. Do that conversion here.
 * Plain text that already has markdown markers (a copy from Obsidian) is only
 * tightened, not rewritten.
 */

const BLOCK_TAGS = new Set([
    'ADDRESS', 'ARTICLE', 'ASIDE', 'BLOCKQUOTE', 'DIV', 'FIGCAPTION', 'FIGURE',
    'FOOTER', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HR', 'LI', 'MAIN',
    'OL', 'P', 'PRE', 'SECTION', 'TABLE', 'UL',
]);

const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'META', 'LINK', 'HEAD', 'TITLE', 'SVG',
    'CANVAS', 'IFRAME', 'TEMPLATE',
]);

type InlineCtx = {
    bold: boolean;
    italic: boolean;
    strike: boolean;
};

const PLAIN_CTX: InlineCtx = { bold: false, italic: false, strike: false };

type PasteEvent = {
    /** React's paste event does not declare modifier keys; present only when the browser sets them. */
    shiftKey?: boolean;
    clipboardData: DataTransfer | null;
    preventDefault: () => void;
    target: EventTarget | null;
    currentTarget: EventTarget | null;
};

export function handleMarkdownPaste(event: PasteEvent, onChange: (value: string) => void): void {
    if (event.shiftKey || !event.clipboardData) return;

    const plain = event.clipboardData.getData('text/plain') ?? '';
    const html = event.clipboardData.getData('text/html') ?? '';
    const markdown = clipboardMarkdown(plain, html);
    if (markdown == null) return;
    if (markdown === normalizePlain(plain).replace(/^\n+|\n+$/g, '')) return;

    const area = pasteTarget(event);
    if (!area) return;

    event.preventDefault();
    const start = area.selectionStart ?? area.value.length;
    const end = area.selectionEnd ?? area.value.length;
    const canInsert = typeof document !== 'undefined' && typeof document.execCommand === 'function';
    if (canInsert && document.execCommand('insertText', false, markdown)) return;

    onChange(area.value.slice(0, start) + markdown + area.value.slice(end));
    const cursor = start + markdown.length;
    requestAnimationFrame(() => {
        area.setSelectionRange(cursor, cursor);
    });
}

export function clipboardMarkdown(plain: string, html: string): string | null {
    const normalizedPlain = normalizePlain(plain).replace(/^\n+|\n+$/g, '');
    const hasPlain = normalizedPlain.trim().length > 0;
    const hasHtml = html.trim().length > 0;
    if (!hasPlain && !hasHtml) return null;

    if (hasHtml && formattingLost(html, normalizedPlain)) {
        const converted = htmlToMarkdown(html);
        if (converted.trim() && (compactLength(normalizedPlain) === 0 || compactLength(converted) >= compactLength(normalizedPlain) * 0.6)) {
            const tidied = tidyMarkdown(converted);
            if (tidied.trim()) return tidied;
        }
    }

    if (!hasPlain) return null;
    const tidied = tidyMarkdown(normalizedPlain);
    return tidied.trim() ? tidied : null;
}

function pasteTarget(event: PasteEvent): HTMLTextAreaElement | null {
    if (typeof HTMLTextAreaElement === 'undefined') return null;
    if (event.target instanceof HTMLTextAreaElement) return event.target;
    if (event.currentTarget instanceof HTMLElement) {
        const area = event.currentTarget.querySelector('textarea');
        if (area instanceof HTMLTextAreaElement) return area;
    }
    return null;
}

function formattingLost(html: string, plain: string): boolean {
    if (typeof DOMParser === 'undefined') return false;
    try {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        if (hasStyled(doc, elementIsBold) && !/\*\*\S|__\S/.test(plain)) return true;
        if (hasStyled(doc, elementIsItalic) && !italicInPlain(plain)) return true;
        if (hasStyled(doc, elementIsStrike) && !/~~\S/.test(plain)) return true;
        if (doc.querySelector('h1,h2,h3,h4,h5,h6') && !/(^|\n)\s*#{1,6}\s+\S/.test(plain)) return true;
        if (doc.querySelector('ul,ol') && !/(^|\n)\s*(?:[-*+]|\d+[.)]|[•●◦▪‣])\s+\S/.test(plain)) return true;
        if (doc.querySelector('a[href]') && !/\[[^\]]+\]\([^)]+\)|https?:\/\//.test(plain)) return true;
        if (doc.querySelector('pre,code') && !/`/.test(plain)) return true;
        if (doc.querySelector('table') && !/(^|\n)\s*\|.+\|/.test(plain)) return true;
        return false;
    } catch {
        return false;
    }
}

function italicInPlain(plain: string): boolean {
    return /(?:^|[^*])\*(?!\*|\s)\S/.test(plain) || /(?:^|[^_])_(?!_|\s)\S/.test(plain);
}

function hasStyled(doc: Document, pred: (el: HTMLElement) => boolean): boolean {
    const nodes = doc.body?.querySelectorAll('*');
    if (!nodes) return false;
    for (const node of Array.from(nodes)) {
        const el = node as HTMLElement;
        if (pred(el) && (el.textContent ?? '').trim()) return true;
    }
    return false;
}

function htmlToMarkdown(html: string): string {
    if (typeof DOMParser === 'undefined') return '';
    try {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        if (!doc.body) return '';
        return renderBlocks(doc.body).map((block) => block.trim()).filter(Boolean).join('\n\n');
    } catch {
        return '';
    }
}

function renderBlocks(parent: ParentNode, ctx: InlineCtx = PLAIN_CTX): string[] {
    const blocks: string[] = [];
    const inline: Node[] = [];

    const flushInline = () => {
        if (!inline.length) return;
        const text = applyCtx(ctx, cleanInline(renderInlineNodes(inline, ctx)));
        inline.length = 0;
        if (text) blocks.push(text);
    };

    for (const child of Array.from(parent.childNodes)) {
        if (child.nodeType === 3) {
            if ((child.textContent ?? '').trim()) inline.push(child);
            continue;
        }
        if (child.nodeType !== 1) continue;
        const el = child as HTMLElement;
        if (SKIP_TAGS.has(el.tagName)) continue;
        // A phrasing wrapper such as Google's <b style="font-weight:normal"> can
        // still contain paragraphs and lists. Treat that as a container.
        if (isBlockTag(el.tagName) || containsBlock(el)) {
            flushInline();
            blocks.push(...renderBlockElement(el, ctx));
            continue;
        }
        inline.push(el);
    }
    flushInline();
    return blocks;
}

function renderBlockElement(el: HTMLElement, ctx: InlineCtx): string[] {
    const tag = el.tagName;
    if (tag === 'UL' || tag === 'OL') return [renderList(el, 0, ctx)];
    if (tag === 'PRE') {
        const pre = renderPre(el);
        return pre ? [pre] : [];
    }
    if (tag === 'TABLE') {
        const table = renderTable(el);
        return table ? [table] : [];
    }
    if (tag === 'HR') return ['---'];
    if (tag === 'BLOCKQUOTE') {
        const quote = renderQuote(el, ctx);
        return quote ? [quote] : [];
    }
    if (/^H[1-6]$/.test(tag)) {
        const next = ctxFor(el, ctx);
        const text = applyCtx(next, cleanInline(renderInlineNodes(Array.from(el.childNodes), next)).replace(/\n/g, ' '));
        return text ? [`${'#'.repeat(Number(tag[1]))} ${text}`] : [];
    }
    if (tag === 'LI') return renderListItem(el, '- ', 0, ctx);
    if (containsBlock(el)) return renderBlocks(el, ctxFor(el, ctx));
    const next = ctxFor(el, ctx);
    const text = applyCtx(next, cleanInline(renderInlineNodes(Array.from(el.childNodes), next)));
    return text ? [text] : [];
}

function renderList(el: HTMLElement, depth: number, ctx: InlineCtx): string {
    const ordered = el.tagName === 'OL';
    const start = positiveInt(el.getAttribute('start')) ?? 1;
    const itemCtx = ctxFor(el, ctx);
    const items = Array.from(el.children).filter((child): child is HTMLElement => child.tagName === 'LI');
    const lines: string[] = [];
    items.forEach((item, index) => {
        lines.push(...renderListItem(item, listMarker(item, ordered, start + index), depth, itemCtx));
    });
    return lines.join('\n');
}

function renderListItem(li: HTMLElement, marker: string, depth: number, ctx: InlineCtx): string[] {
    const indent = '  '.repeat(depth);
    const lines: string[] = [];
    const nested: string[] = [];
    const buf: Node[] = [];

    const itemCtx = ctxFor(li, ctx);
    const flush = () => {
        const text = cleanInline(renderInlineNodes(buf, itemCtx));
        buf.length = 0;
        if (!text) return;
        const parts = text.split('\n').map((part) => part.trim()).filter(Boolean);
        parts.forEach((part, index) => {
            const marked = applyCtx(itemCtx, part);
            if (lines.length === 0 && index === 0) lines.push(`${indent}${marker}${marked}`);
            else lines.push(`${indent}  ${marked}`);
        });
    };

    for (const child of Array.from(li.childNodes)) {
        if (child.nodeType === 1) {
            const el = child as HTMLElement;
            if (el.tagName === 'UL' || el.tagName === 'OL') {
                flush();
                nested.push(renderList(el, depth + 1, itemCtx));
                continue;
            }
        }
        buf.push(child);
    }
    flush();
    if (!lines.length && nested.length) lines.push(`${indent}${marker.trimEnd()}`);
    nested.forEach((block) => lines.push(...block.split('\n')));
    return lines;
}

function listMarker(li: HTMLElement, ordered: boolean, number: number): string {
    const box = directCheckbox(li);
    if (box) {
        const checked = box.hasAttribute('checked') || box.getAttribute('aria-checked') === 'true';
        return checked ? '- [x] ' : '- [ ] ';
    }
    return ordered ? `${number}. ` : '- ';
}

function directCheckbox(li: HTMLElement): HTMLElement | null {
    for (const child of Array.from(li.children)) {
        if (isCheckbox(child)) return child;
        if (child.tagName === 'P' || child.tagName === 'DIV' || child.tagName === 'LABEL') {
            for (const grand of Array.from(child.children)) {
                if (isCheckbox(grand)) return grand;
            }
        }
    }
    return null;
}

function isCheckbox(el: Element): el is HTMLElement {
    return el.tagName === 'INPUT' && (el.getAttribute('type') ?? '').toLowerCase() === 'checkbox';
}

function renderQuote(el: HTMLElement, ctx: InlineCtx): string {
    const inner = renderBlocks(el, ctx).map((block) => block.trim()).filter(Boolean).join('\n\n');
    if (!inner) return '';
    return inner.split('\n').map((line) => (line.trim() ? `> ${line}` : '>')).join('\n');
}

function renderPre(el: HTMLElement): string {
    const codeEl = Array.from(el.children).find((child) => child.tagName === 'CODE');
    const source = (codeEl ?? el).textContent ?? '';
    const body = source.replace(/^\n/, '').replace(/\n$/, '');
    const className = `${codeEl?.getAttribute('class') ?? ''} ${el.getAttribute('class') ?? ''}`;
    const lang = /(?:language|lang)-([\w#+.-]+)/.exec(className)?.[1] ?? '';
    return `\`\`\`${lang}\n${body}\n\`\`\``;
}

function renderTable(table: HTMLElement): string {
    const rows = Array.from(table.querySelectorAll('tr'));
    if (!rows.length) return '';
    const cellsOf = (row: Element) => Array.from(row.children)
        .filter((cell) => cell.tagName === 'TH' || cell.tagName === 'TD')
        .map((cell) => applyCtx(PLAIN_CTX, cleanInline(renderInlineNodes(Array.from(cell.childNodes), PLAIN_CTX))).replace(/\|/g, '\\|').replace(/\n/g, ' '));
    const header = cellsOf(rows[0]);
    if (!header.length) return '';
    const body = rows.slice(1).map((row) => cellsOf(row));
    const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
    return [line(header), line(header.map(() => '---')), ...body.map((row) => line(row))].join('\n');
}

function renderInlineNodes(nodes: ArrayLike<Node>, ctx: InlineCtx): string {
    let out = '';
    for (const node of Array.from(nodes)) {
        if (node.nodeType === 3) {
            out += (node.textContent ?? '').replace(/\s+/g, ' ');
            continue;
        }
        if (node.nodeType !== 1) continue;
        out += renderInlineElement(node as HTMLElement, ctx);
    }
    return out;
}

function renderInlineElement(el: HTMLElement, ctx: InlineCtx): string {
    const tag = el.tagName;
    if (SKIP_TAGS.has(tag) || tag === 'INPUT') return '';
    if (tag === 'BR') return '\n';
    if (tag === 'IMG') return renderImage(el);
    if (tag === 'CODE') return inlineCode(el.textContent ?? '');
    if (tag === 'A') return renderLink(el, ctx);
    if (tag === 'UL' || tag === 'OL') return `\n${renderList(el, 0, ctx)}\n`;

    const next = ctxFor(el, ctx);
    let text = renderInlineNodes(el.childNodes, next);
    if (!ctx.strike && next.strike) text = wrapMarker('~~', text);
    if (!ctx.italic && next.italic) text = wrapMarker('*', text);
    if (!ctx.bold && next.bold) text = wrapMarker('**', text);
    return text;
}

function renderLink(el: HTMLElement, ctx: InlineCtx): string {
    const href = (el.getAttribute('href') ?? '').trim();
    const label = cleanInline(renderInlineNodes(el.childNodes, ctx)).replace(/\n/g, ' ');
    if (!href || href === '#' || href.toLowerCase().startsWith('javascript:')) return label;
    if (!label || label === href) return href;
    return `[${label.replace(/\[/g, '\\[').replace(/\]/g, '\\]')}](${href})`;
}

function renderImage(el: HTMLElement): string {
    const src = el.getAttribute('src') ?? '';
    if (!/^https?:\/\//i.test(src)) return '';
    const width = Number(el.getAttribute('width') ?? 0);
    const height = Number(el.getAttribute('height') ?? 0);
    if ((width && width <= 2) || (height && height <= 2)) return '';
    return `![${(el.getAttribute('alt') ?? '').trim()}](${src})`;
}

function inlineCode(text: string): string {
    if (!text) return '';
    if (text.includes('\n')) return `\`\`\`\n${text.replace(/^\n|\n$/g, '')}\n\`\`\``;
    let run = 0;
    let longest = 0;
    for (const ch of text) {
        if (ch === '`') {
            run += 1;
            if (run > longest) longest = run;
        } else {
            run = 0;
        }
    }
    const ticks = '`'.repeat(longest + 1);
    const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : '';
    return `${ticks}${pad}${text}${pad}${ticks}`;
}

function ctxFor(el: HTMLElement, ctx: InlineCtx): InlineCtx {
    return {
        bold: ctx.bold || elementIsBold(el),
        italic: ctx.italic || elementIsItalic(el),
        strike: ctx.strike || elementIsStrike(el),
    };
}

function elementIsBold(el: HTMLElement): boolean {
    if (el.id?.startsWith('docs-internal-guid')) return false;
    const weight = declaredStyle(el, 'font-weight');
    if (weight === 'normal' || weight === '400' || weight === 'lighter') return false;
    if (weight === 'bold' || weight === 'bolder' || (/^\d+$/.test(weight) && Number(weight) >= 600)) return true;
    if (el.tagName === 'B' || el.tagName === 'STRONG') return true;
    return /\b(bold|font-bold)\b/i.test(classNameOf(el));
}

function elementIsItalic(el: HTMLElement): boolean {
    const style = declaredStyle(el, 'font-style');
    if (style === 'normal') return false;
    if (style === 'italic' || style === 'oblique') return true;
    if (el.tagName === 'I' || el.tagName === 'EM') return true;
    return /\b(italic|font-italic)\b/i.test(classNameOf(el));
}

function elementIsStrike(el: HTMLElement): boolean {
    if (el.tagName === 'DEL' || el.tagName === 'S' || el.tagName === 'STRIKE') return true;
    return /line-through/i.test(declaredStyle(el, 'text-decoration'));
}

function declaredStyle(el: HTMLElement, prop: string): string {
    const raw = el.getAttribute?.('style') ?? '';
    const match = raw.match(new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, 'i'));
    return match?.[1]?.trim().toLowerCase() ?? '';
}

function classNameOf(el: HTMLElement): string {
    return typeof el.className === 'string' ? el.className : '';
}

function containsBlock(el: Element): boolean {
    for (const child of Array.from(el.children)) {
        if (isBlockTag(child.tagName) || containsBlock(child)) return true;
    }
    return false;
}

function isBlockTag(tag: string): boolean {
    return BLOCK_TAGS.has(tag);
}

function applyCtx(ctx: InlineCtx, text: string): string {
    if (!text) return text;
    let out = text;
    if (ctx.strike) out = wrapMarker('~~', out);
    if (ctx.italic) out = wrapMarker('*', out);
    if (ctx.bold) out = wrapMarker('**', out);
    return out;
}

function wrapMarker(marker: string, text: string): string {
    return text.split('\n').map((line) => {
        const leadLen = line.length - line.trimStart().length;
        const trimmedEnd = line.trimEnd();
        const trail = line.slice(trimmedEnd.length);
        const core = trimmedEnd.slice(leadLen);
        if (!core) return line;
        return `${line.slice(0, leadLen)}${marker}${core}${marker}${trail}`;
    }).join('\n');
}

function cleanInline(text: string): string {
    return text.replace(/[ \t]*\n[ \t]*/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function tidyMarkdown(text: string): string {
    const { masked, fences } = maskFences(normalizePlain(text).replace(/^\n+|\n+$/g, ''));
    const lines = masked.split('\n').map(normalizeListLine);
    const out: string[] = [];
    for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim() === '') {
            const prev = lastContent(out);
            let j = i + 1;
            while (j < lines.length && lines[j].trim() === '') j++;
            const next = lines[j];
            if (!next) continue;
            if (prev && tightListPair(prev, next)) continue;
            if (out.length > 0 && out[out.length - 1].trim() === '') continue;
            if (out.length === 0) continue;
            out.push('');
            continue;
        }
        out.push(lines[i]);
    }
    return restoreFences(out.join('\n'), fences).replace(/^\n+|\n+$/g, '');
}

function normalizePlain(text: string): string {
    return text
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/[\u200B\u200C\u200D\uFEFF]/g, '')
        .replace(/\u00A0/g, ' ');
}

function normalizeListLine(line: string): string {
    if (isFenceToken(line)) return line;
    const bullet = /^(\s*)[•●◦▪‣]\s+(.*)$/.exec(line);
    const star = bullet ? null : /^(\s*)[*+]\s+(.*)$/.exec(line);
    const normalized = bullet
        ? `${bullet[1]}- ${bullet[2]}`
        : star
            ? `${star[1]}- ${star[2]}`
            : line;
    if (/^(\s*)(?:[-*+]|\d+[.)])\s*$/.test(normalized)) return normalized.replace(/[ \t]+$/g, ' ');
    return normalized.replace(/[ \t]+$/g, '');
}

function maskFences(text: string): { masked: string; fences: string[] } {
    const fences: string[] = [];
    const masked = text.replace(/```[^\n]*\n[\s\S]*?\n```/g, (block) => {
        const token = `\u0000FENCE${fences.length}\u0000`;
        fences.push(block);
        return token;
    });
    return { masked, fences };
}

function restoreFences(text: string, fences: string[]): string {
    return text.replace(/\u0000FENCE(\d+)\u0000/g, (_match, index: string) => fences[Number(index)] ?? '');
}

function isFenceToken(line: string): boolean {
    return /^\u0000FENCE\d+\u0000$/.test(line);
}

function listInfo(line: string): { indent: number; kind: 'bullet' | 'ordered' } | null {
    const match = /^(\s*)([-*+]|\d+[.)])\s+\S/.exec(line);
    if (!match) return null;
    const marker = match[2];
    const kind = marker === '-' || marker === '*' || marker === '+' ? 'bullet' : 'ordered';
    return { indent: match[1].length, kind };
}

/** Blank lines between sibling items, or a parent and its nested item, are Gemini noise. */
function tightListPair(prev: string, next: string): boolean {
    const a = listInfo(prev);
    const b = listInfo(next);
    if (!a || !b || a.kind !== b.kind) return false;
    return a.indent === b.indent || b.indent === a.indent + 2;
}

function lastContent(lines: string[]): string | null {
    for (let i = lines.length - 1; i >= 0; i--) {
        if (lines[i].trim() !== '') return lines[i];
    }
    return null;
}

function compactLength(text: string): number {
    return text.replace(/\s+/g, '').length;
}

function positiveInt(value: string | null): number | null {
    if (!value) return null;
    const parsed = Number(value);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}
