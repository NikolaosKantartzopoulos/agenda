'use client';

import { useQuery } from '@tanstack/react-query';
import {
    listTransactionsForBudgetEntry,
    type TxKind,
} from '@/app/(protected)/finances/_api/transactions-api';

const DISTINCT_NOTE_LIMIT = 7;

/** Newest-first rows → up to 7 unique non-empty notes. */
export function recentDistinctNotes(
    rows: Array<{ note?: string | null }>,
    limit = DISTINCT_NOTE_LIMIT,
): string[] {
    const seen = new Set<string>();
    const notes: string[] = [];
    for (const row of rows) {
        const note = row.note?.trim();
        if (!note || seen.has(note)) continue;
        seen.add(note);
        notes.push(note);
        if (notes.length >= limit) break;
    }
    return notes;
}

/** Multiline notes show the first three words of the first line. */
export function noteButtonLabel(note: string): string {
    const lines = note.split(/\r?\n/);
    if (lines.length < 2) return note.trim();
    const firstRow = (lines.find((line) => line.trim()) ?? '').trim();
    return firstRow.split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
}

export function useRecentEntryNotes(
    teamId: string | null | undefined,
    kind: TxKind,
    entryId: string | null,
): string[] {
    const { data } = useQuery({
        queryKey: ['tx', teamId, kind, 'entry-notes', entryId],
        queryFn: ({ signal }) => listTransactionsForBudgetEntry(kind, entryId!, signal),
        enabled: Boolean(teamId && entryId),
        staleTime: 60_000,
        select: recentDistinctNotes,
    });
    return data ?? [];
}
