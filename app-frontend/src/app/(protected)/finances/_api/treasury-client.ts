import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';
import type {
    BulkSnapshotPayload,
    TreasuryAccountDto,
    TreasuryMatrixDto,
    TreasuryUuid,
    UpsertTreasuryAccountRequest,
} from '../_types/treasury-types';

const treasuryBase = `${API_BASE}/v1/finances/treasury`;

export async function listTreasuryAccounts(): Promise<TreasuryAccountDto[]> {
    return moduleFetch<TreasuryAccountDto[]>(`${treasuryBase}/accounts`);
}

export async function createTreasuryAccount(
    payload: Required<Pick<UpsertTreasuryAccountRequest, 'displayName'>> &
        Pick<UpsertTreasuryAccountRequest, 'ownerUsername'>
): Promise<TreasuryAccountDto> {
    return moduleFetch<TreasuryAccountDto>(treasuryBase, { method: 'POST', body: payload });
}

export async function patchTreasuryAccount(
    accountId: TreasuryUuid,
    payload: UpsertTreasuryAccountRequest
): Promise<TreasuryAccountDto> {
    return moduleFetch<TreasuryAccountDto>(`${treasuryBase}/${accountId}`, {
        method: 'PATCH',
        body: payload,
    });
}

export async function deleteTreasuryAccount(accountId: TreasuryUuid): Promise<void> {
    await moduleFetch<void>(`${treasuryBase}/${accountId}`, { method: 'DELETE' });
}

export async function fetchTreasuryMatrixByDates(opts?: {
    from?: string;
    to?: string;
}): Promise<TreasuryMatrixDto> {
    const qs = new URLSearchParams();
    if (opts?.from) qs.set('from', opts.from);
    if (opts?.to) qs.set('to', opts.to);
    const suffix = qs.toString() ? `?${qs}` : '';
    return moduleFetch<TreasuryMatrixDto>(`${treasuryBase}/matrix${suffix}`);
}

export async function fetchTreasuryYearlyAverages(): Promise<TreasuryMatrixDto> {
    return moduleFetch<TreasuryMatrixDto>(`${treasuryBase}/matrix/yearly-averages`);
}

export async function createTreasurySnapshotBulk(payload: BulkSnapshotPayload): Promise<void> {
    await moduleFetch<void>(`${treasuryBase}/snapshots/bulk`, { method: 'POST', body: payload });
}

export async function createTreasurySnapshotBulkOverwrite(
    payload: BulkSnapshotPayload,
    overwrite: boolean
): Promise<void> {
    await moduleFetch<void>(`${treasuryBase}/snapshots/bulk?overwrite=${overwrite ? 'true' : 'false'}`, {
        method: 'POST',
        body: payload,
    });
}

export async function listTreasurySnapshotsOfDate(dateISO: string): Promise<unknown> {
    return moduleFetch<unknown>(`${treasuryBase}/snapshots?date=${encodeURIComponent(dateISO)}`);
}

export async function deleteTreasurySnapshotsOfDate(dateISO: string): Promise<void> {
    await moduleFetch<void>(`${treasuryBase}/snapshots?date=${encodeURIComponent(dateISO)}`, {
        method: 'DELETE',
    });
}
