import { translate as tr } from '@/i18n/translate';


import {API_BASE, apiFetch} from '@/lib/apiFetch';
import type {
    CreateSeasonPayload,
    FruitsAndVegetablesSeasonDto,
    InfoSeasonsCapabilitiesDto,
    SeasonalWindowQuery,
    UpdateSeasonPayload,
} from '../_types/seasonal-produce-types';

const BASE = API_BASE + '/v1/info/seasons';

/** Whether the current user may create/update/delete season entries */
export async function getSeasonsCapabilities(): Promise<InfoSeasonsCapabilitiesDto> {
    const res = await apiFetch(`${BASE}/capabilities`, { method: 'GET' });
    return (await res.json()) as InfoSeasonsCapabilitiesDto;
}

/** Get all entries */
export async function getAllSeasons(): Promise<FruitsAndVegetablesSeasonDto[]> {
    const res = await apiFetch(`${BASE}`, { method: 'GET' });
    return (await res.json()) as FruitsAndVegetablesSeasonDto[];
}

/** Get one entry by primary key (name) */
export async function getSeasonByName(name: string): Promise<FruitsAndVegetablesSeasonDto> {
    const res = await apiFetch(`${BASE}/${encodeURIComponent(name)}`, { method: 'GET' });
    return (await res.json()) as FruitsAndVegetablesSeasonDto;
}

/** Get entries that overlap with the ±windowDays range around "now" (default 15) */
export async function getInSeasonWindow(opts?: SeasonalWindowQuery): Promise<FruitsAndVegetablesSeasonDto[]> {
    const params = new URLSearchParams();
    if (opts?.windowDays != null) params.set('windowDays', String(opts.windowDays));
    const qs = params.toString();
    const url = qs ? `${BASE}/in-season-window?${qs}` : `${BASE}/in-season-window`;
    const res = await apiFetch(url, { method: 'GET' });
    return (await res.json()) as FruitsAndVegetablesSeasonDto[];
}

/** Create a new entry */
export async function createSeason(payload: CreateSeasonPayload): Promise<FruitsAndVegetablesSeasonDto> {
    const res = await apiFetch(`${BASE}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    return (await res.json()) as FruitsAndVegetablesSeasonDto;
}

/** Update an existing entry (by name) */
export async function updateSeason(name: string, payload: UpdateSeasonPayload): Promise<FruitsAndVegetablesSeasonDto> {
    const res = await apiFetch(`${BASE}/${encodeURIComponent(name)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    });
    return (await res.json()) as FruitsAndVegetablesSeasonDto;
}

/** Delete an entry (by name) */
export async function deleteSeason(name: string): Promise<void> {
    const res = await apiFetch(`${BASE}/${encodeURIComponent(name)}`, { method: 'DELETE' });
    if (!res.ok && res.status !== 204) {
        const text = await res.text();
        throw new Error(tr("Failed to delete season ({0}): {1}", [res.status, text]));
    }
}
