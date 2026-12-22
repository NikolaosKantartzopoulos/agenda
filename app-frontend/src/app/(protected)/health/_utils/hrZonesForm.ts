import { translate as tr } from '@/i18n/translate';
import type { DailyLogDto, ExerciseKind, HrZonesSection } from '../_types/health-types';
import { exerciseSection } from './exerciseSection';

export const HR_ZONE_FIELDS = [
    { key: 'z1', label: 'Z1' },
    { key: 'z2', label: 'Z2' },
    { key: 'z3', label: 'Z3' },
    { key: 'z4', label: 'Z4' },
    { key: 'z5', label: 'Z5' },
] as const;

export type HrZoneKey = (typeof HR_ZONE_FIELDS)[number]['key'];
export type HrZoneForm = Record<HrZoneKey, string>;

export function emptyHrZoneForm(): HrZoneForm {
    return { z1: '', z2: '', z3: '', z4: '', z5: '' };
}

export function hrZoneFormFromLog(log: DailyLogDto, kind: ExerciseKind = 'cycling'): HrZoneForm {
    const zones = exerciseSection(log, kind)?.hrZones;
    return {
        z1: zones?.z1 == null ? '' : String(zones.z1),
        z2: zones?.z2 == null ? '' : String(zones.z2),
        z3: zones?.z3 == null ? '' : String(zones.z3),
        z4: zones?.z4 == null ? '' : String(zones.z4),
        z5: zones?.z5 == null ? '' : String(zones.z5),
    };
}

function parseZoneInput(raw: string, label: string): number | null {
    const trimmed = raw.trim();
    if (trimmed === '') return null;
    const value = Number(trimmed.replace(',', '.'));
    if (!Number.isFinite(value)) {
        throw new Error(tr("{0} must be a number", [label]));
    }
    return Math.round(value);
}

export function parseHrZoneForm(form: HrZoneForm): HrZonesSection | null {
    const hrZones: HrZonesSection = {
        z1: parseZoneInput(form.z1, 'Z1'),
        z2: parseZoneInput(form.z2, 'Z2'),
        z3: parseZoneInput(form.z3, 'Z3'),
        z4: parseZoneInput(form.z4, 'Z4'),
        z5: parseZoneInput(form.z5, 'Z5'),
    };
    if ([hrZones.z1, hrZones.z2, hrZones.z3, hrZones.z4, hrZones.z5].every((value) => value == null)) {
        return null;
    }
    return hrZones;
}

export function applyHrZonesToDailyLog(log: DailyLogDto, hrZones: HrZonesSection | null): DailyLogDto {
    return applyHrZonesToExercise(log, hrZones, 'cycling');
}

export function applyHrZonesToExercise(
    log: DailyLogDto,
    hrZones: HrZonesSection | null,
    kind: ExerciseKind
): DailyLogDto {
    if (kind === 'running') {
        return {
            ...log,
            running: {
                ...(log.running ?? {}),
                hrZones,
            },
        };
    }
    return {
        ...log,
        cycling: {
            ...(log.cycling ?? {}),
            hrZones,
        },
    };
}
