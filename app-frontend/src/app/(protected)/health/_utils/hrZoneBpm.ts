import { translate as tr } from '@/i18n/translate';
import type { CellStyle } from './healthColors';
import { emptyMetricCellStyle, isEmptyMetricValue } from './healthColors';
import { HR_ZONE_COLORS } from './hrZoneColors';
import type { HrZoneBpmLimits } from '../_types/health-types';

/** Inclusive upper BPM: Z1 ≤114, Z2 115–134, Z3 135–159, Z4 160–185, Z5 >185 (cap 220). */
export const DEFAULT_HR_ZONE_BPM: HrZoneBpmLimits = {
    z1MaxBpm: 114,
    z2MaxBpm: 134,
    z3MaxBpm: 159,
    z4MaxBpm: 185,
    z5MaxBpm: 220,
};

const ZONE_LABELS = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'] as const;

export function hrZoneBpmFieldMeta(): { key: keyof HrZoneBpmLimits; label: string; color: string }[] {
    return ZONE_LABELS.map((label, i) => ({
        key: `z${i + 1}MaxBpm` as keyof HrZoneBpmLimits,
        label: tr("{0} max", [label]),
        color: HR_ZONE_COLORS[i],
    }));
}

/** BPM inclusive upper bound per zone; above Z4 max → Z5. */
export function resolveHrZoneIndex(bpm: number, limits: HrZoneBpmLimits): number {
    if (bpm <= limits.z1MaxBpm) return 0;
    if (bpm <= limits.z2MaxBpm) return 1;
    if (bpm <= limits.z3MaxBpm) return 2;
    if (bpm <= limits.z4MaxBpm) return 3;
    return 4;
}

export function hrZoneBpmCellStyle(
    bpm: number | null | undefined,
    limits: HrZoneBpmLimits | null | undefined
): CellStyle {
    if (isEmptyMetricValue(bpm ?? null)) return emptyMetricCellStyle();
    const lim = limits ?? DEFAULT_HR_ZONE_BPM;
    const idx = resolveHrZoneIndex(bpm as number, lim);
    return {
        bgcolor: HR_ZONE_COLORS[idx],
        color: idx >= 3 ? '#fff' : '#212121',
    };
}
