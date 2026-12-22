export type TreasuryUuid = string;

export type TreasuryAccountDto = {
    accountId: TreasuryUuid;
    teamId: TreasuryUuid;
    displayName: string;
    currencyCode: string;
    ownerUsername?: string | null;
    ownerDisplayName?: string | null;
    ownerPrimaryColorHex?: string | null;
};

export type UpsertTreasuryAccountRequest = {
    displayName?: string;
    ownerUsername?: string | null;
};

export type TreasuryMatrixMode = 'DATES' | 'YEARLY_AVERAGES';

export type TreasuryMatrixColumnMeta = {
    accountId: TreasuryUuid;
    displayName: string;
    currencyCode: string;
    ownerUsername?: string | null;
    ownerPrimaryColorHex?: string | null;
};

export type TreasuryMatrixRow = {
    keyDate?: string | null;
    keyYear?: number | null;
    valuesByAccount: Record<TreasuryUuid, number>;
    rowTotal: number;
};

export type TreasuryMatrixDto = {
    teamId: TreasuryUuid;
    mode: TreasuryMatrixMode;
    fromDate?: string | null;
    toDate?: string | null;
    columns: TreasuryMatrixColumnMeta[];
    rows: TreasuryMatrixRow[];
};

export type BulkSnapshotItem = { accountId: TreasuryUuid; amount: number };

export type BulkSnapshotPayload = {
    referencesSnapshotDate: string;
    originalSnapshotDate?: string | null;
    items: BulkSnapshotItem[];
};

/** @deprecated Use TreasuryUuid */
export type UUID = TreasuryUuid;
