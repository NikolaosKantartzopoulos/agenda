import { translate as tr } from '@/i18n/translate';
import { LLM_RESPONSE_CODE_BLOCK_INSTRUCTION } from '@/lib/llmOutput';
export type LlmTransactionLine = {
    date: string;
    type: string;
    amount: number;
    category: string;
    subcategory: string;
    entry: string;
    kind: string;
    note: string;
};

export function formatTransactionsForLlm(input: {
    rows: LlmTransactionLine[];
    listKind: string;
    rangeLabel: string;
}): string {
    const expense = round2(input.rows.reduce((sum, row) => sum + (row.type === 'EXPENSE' ? row.amount : 0), 0));
    const income = round2(input.rows.reduce((sum, row) => sum + (row.type === 'INCOME' ? row.amount : 0), 0));
    const scope = tr("all listed ({0})", [input.rows.length]);

    const lines = [
        'Transactions for questions. Amounts are EUR. Type is INCOME or EXPENSE. Amount is the stored value.',
        LLM_RESPONSE_CODE_BLOCK_INSTRUCTION,
        tr("Scope: {0}", [scope]),
        tr("List: {0}", [input.listKind]),
        tr("Range: {0}", [input.rangeLabel]),
        tr("Totals: expense {0}, income {1}", [expense.toFixed(2), income.toFixed(2)]),
        '',
        ['date', 'type', 'amount', 'category', 'subcategory', 'entry', 'kind', 'note'].join('\t'),
        ...input.rows.map((row) => [
            plain(row.date),
            plain(row.type),
            row.amount.toFixed(2),
            plain(row.category),
            plain(row.subcategory),
            plain(row.entry),
            plain(row.kind),
            plain(row.note),
        ].join('\t')),
    ];

    return lines.join('\n');
}

export function downloadTextFile(filename: string, text: string) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            return fallbackCopyToClipboard(text);
        }
    }
    return fallbackCopyToClipboard(text);
}

function plain(value: string): string {
    return value.replace(/[\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function round2(value: number): number {
    return Math.round(value * 100) / 100;
}

function fallbackCopyToClipboard(text: string): boolean {
    try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        return copied;
    } catch {
        return false;
    }
}

export function isoLocalDate(value: string | Date | null | undefined): string {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
