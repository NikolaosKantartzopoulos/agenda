import { translate as tr } from '@/i18n/translate';
import { formatDate } from '@/lib/ui/formatDateTime';
import { normalizeGreek } from '@/lib/ui/utilities';
import type { EventEntryDto, EventSeriesDto } from '@/app/(protected)/calendar/_types/calendar-types';
import type { NoteEntryDto, NoteFolderDto } from '@/app/(protected)/notes/_types/notes-types';
import type { RecipeDto } from '@/app/(protected)/recipes/_types/recipes-types';

export type GlobalSearchEntityType = 'note' | 'folder' | 'event' | 'series' | 'recipe';

export type GlobalSearchHit = {
    key: string;
    type: GlobalSearchEntityType;
    typeLabel: string;
    title: string;
    href: string;
    rank: number;
};

export type GlobalSearchSources = {
    notes: NoteEntryDto[];
    folders: NoteFolderDto[];
    events: EventEntryDto[];
    series: EventSeriesDto[];
    recipes: RecipeDto[];
};

const TYPE_ORDER: GlobalSearchEntityType[] = ['note', 'folder', 'event', 'series', 'recipe'];
export const MAX_GLOBAL_SEARCH_HITS = 40;

function matchRank(query: string, title: string, extraHaystack: string): number | null {
    const nTitle = normalizeGreek(title);
    if (nTitle.startsWith(query)) return 0;
    if (nTitle.includes(query)) return 1;
    if (normalizeGreek(extraHaystack).includes(query)) return 2;
    return null;
}

function eventTypeLabel(eventDateTime: string): string {
    const d = new Date(eventDateTime);
    if (Number.isNaN(d.getTime())) return tr("Event");
    return tr("Event · {0}", [formatDate(d)]);
}

export function buildGlobalSearchHits(query: string, sources: GlobalSearchSources): GlobalSearchHit[] {
    const q = normalizeGreek(query.trim());
    if (!q) return [];

    const hits: GlobalSearchHit[] = [];

    for (const note of sources.notes) {
        const title = note.title ?? '';
        const rank = matchRank(
            q,
            title,
            `${note.body ?? ''} ${note.primaryFolderTitle ?? ''}`
        );
        if (rank == null) continue;
        hits.push({
            key: `note:${note.uuid}`,
            type: 'note',
            typeLabel: note.archived ? tr("Note · archived") : tr("Note"),
            title,
            href: `/notes/${encodeURIComponent(note.uuid)}`,
            rank,
        });
    }

    for (const folder of sources.folders) {
        const title = folder.title ?? '';
        const rank = matchRank(q, title, '');
        if (rank == null) continue;
        hits.push({
            key: `folder:${folder.uuid}`,
            type: 'folder',
            typeLabel: tr("Folder"),
            title,
            href: `/notes/folders/${encodeURIComponent(folder.uuid)}`,
            rank,
        });
    }

    for (const event of sources.events) {
        const title = event.eventTitle ?? '';
        const rank = matchRank(q, title, `${event.note ?? ''} ${event.locationLabel ?? ''}`);
        if (rank == null) continue;
        hits.push({
            key: `event:${event.eventEntryId}`,
            type: 'event',
            typeLabel: eventTypeLabel(event.eventDateTime),
            title,
            href: `/calendar/events/${encodeURIComponent(event.eventEntryId)}/edit`,
            rank,
        });
    }

    for (const series of sources.series) {
        const title = series.seriesTitle ?? '';
        const rank = matchRank(q, title, '');
        if (rank == null) continue;
        hits.push({
            key: `series:${series.eventSeriesId}`,
            type: 'series',
            typeLabel: tr("Series"),
            title,
            href: `/calendar/series/${encodeURIComponent(series.eventSeriesId)}`,
            rank,
        });
    }

    for (const recipe of sources.recipes) {
        const title = recipe.title ?? '';
        const rank = matchRank(q, title, `${recipe.ingredients ?? ''} ${recipe.method ?? ''}`);
        if (rank == null) continue;
        const display = recipe.emoji ? `${recipe.emoji} ${title}` : title;
        hits.push({
            key: `recipe:${recipe.id}`,
            type: 'recipe',
            typeLabel: tr("Recipe"),
            title: display,
            href: `/recipes/view/${encodeURIComponent(recipe.id)}`,
            rank,
        });
    }

    return hits
        .sort((a, b) => {
            if (a.rank !== b.rank) return a.rank - b.rank;
            const typeDelta = TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type);
            if (typeDelta !== 0) return typeDelta;
            return a.title.localeCompare(b.title, 'el');
        })
        .slice(0, MAX_GLOBAL_SEARCH_HITS);
}
