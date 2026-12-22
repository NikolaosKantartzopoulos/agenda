

export type ISOInstant = string; // e.g. "2025-06-01T00:00:00+02:00"

export interface InfoSeasonsCapabilitiesDto {
    canManage: boolean;
}

export interface FruitsAndVegetablesSeasonDto {
    name: string;                 // PK (EN)
    nameGr: string;               // Greek display name
    emoji?: string | null;        // 🥑🍓 optional field
    seasonStartDate: ISOInstant;  // TIMESTAMPTZ from backend
    seasonEndDate: ISOInstant;    // TIMESTAMPTZ from backend
    createdAt: ISOInstant;
    updatedAt: ISOInstant;
    type: string;
}

/** Payload for creating a new season entry */
export interface CreateSeasonPayload {
    name: string;
    nameGr: string;
    emoji?: string | null;
    seasonStartDate: ISOInstant;
    seasonEndDate: ISOInstant;
}

/** Payload for updating an existing entry */
export interface UpdateSeasonPayload {
    nameGr: string;
    emoji?: string | null;
    seasonStartDate: ISOInstant;
    seasonEndDate: ISOInstant;
}

/** Optional query for the ±window days endpoint */
export interface SeasonalWindowQuery {
    windowDays?: number; // defaults to 15 on the backend (1..60 allowed)
}

/** Small helper if you want Date objects on the client */
export function toDates(entry: FruitsAndVegetablesSeasonDto) {
    return {
        ...entry,
        seasonStart: new Date(entry.seasonStartDate),
        seasonEnd: new Date(entry.seasonEndDate),
        created: new Date(entry.createdAt),
        updated: new Date(entry.updatedAt),
    };
}
