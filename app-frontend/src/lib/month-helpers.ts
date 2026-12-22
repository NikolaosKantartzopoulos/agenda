import { intlLocale } from '@/i18n/locale';

export type MonthIso =
    `${number}-${'01'|'02'|'03'|'04'|'05'|'06'|'07'|'08'|'09'|'10'|'11'|'12'}`;

/** Last full month in UTC, as YYYY-MM */
export function lastFullMonthISO(today = new Date()): MonthIso {
    const y = today.getUTCFullYear();
    const m = today.getUTCMonth(); // 0..11 (current month)
    // last full month = previous month (UTC)
    const prevMonth0 = (m + 11) % 12;             // 0..11
    const prevYear   = m === 0 ? y - 1 : y;
    const mm = String(prevMonth0 + 1).padStart(2, '0');
    return `${prevYear}-${mm}` as MonthIso;
}

/** Returns the last N full months in ascending order (oldest → newest), UTC. */
export function lastNFullMonths(n: number, today = new Date()): MonthIso[] {
    const out: MonthIso[] = [];
    let y = today.getUTCFullYear();
    let m0 = today.getUTCMonth() - 1; // start from last full month
    if (m0 < 0) { m0 = 11; y -= 1; }

    for (let i = 0; i < n; i++) {
        const mm = String(m0 + 1).padStart(2, '0');
        out.push(`${y}-${mm}` as MonthIso);
        m0 -= 1;
        if (m0 < 0) { m0 = 11; y -= 1; }
    }
    return out.reverse();
}

/** Inclusive list of YYYY-MM from start to end (ascending). */
export function monthsBetweenInclusive(startISO: MonthIso, endISO: MonthIso): MonthIso[] {
    let [sy, sm] = startISO.split('-').map(Number);
    const [ey, em] = endISO.split('-').map(Number);
    const out: MonthIso[] = [];
    while (sy < ey || (sy === ey && sm <= em)) {
        out.push(`${sy}-${String(sm).padStart(2, '0')}` as MonthIso);
        sm += 1;
        if (sm === 13) { sm = 1; sy += 1; }
    }
    return out;
}

/** Formats YYYY-MM as “Sep 2025” in the device language, UTC. */
export function fmtMonth(iso: MonthIso): string {
    const [y, m] = iso.split('-').map(Number);
    return new Intl.DateTimeFormat(intlLocale(), { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
}
