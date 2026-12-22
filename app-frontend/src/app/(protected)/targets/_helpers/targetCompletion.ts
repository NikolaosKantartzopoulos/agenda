import type { TargetDto } from '../_types/targets-types';

/** Active goal types (weekly is deprecated and ignored). */
export function isSupportedPeriod(period: string): period is 'DAILY' | 'LONG_TERM' {
    return period === 'DAILY' || period === 'LONG_TERM';
}

/** Whether this target counts as complete for the main list on a given day. */
export function isCompletedForDate(target: TargetDto, referenceIso: string): boolean {
    const dates = target.successDates ?? [];
    if (!referenceIso) return false;

    if (target.period === 'DAILY') {
        return dates.includes(referenceIso);
    }
    if (target.period === 'LONG_TERM') {
        return dates.length > 0;
    }
    return false;
}

export function completionKeyForToggle(target: TargetDto, referenceIso: string): string {
    if (target.period === 'LONG_TERM') {
        return target.successDates[target.successDates.length - 1] ?? referenceIso;
    }
    return referenceIso;
}

/** Goals shown on the main /targets page (failed, weekly, and completed long-term excluded). */
export function filterMainListTargets(targets: TargetDto[], referenceIso: string): TargetDto[] {
    return targets.filter(
        (t) =>
            !t.failedAt &&
            isSupportedPeriod(t.period) &&
            !(t.period === 'LONG_TERM' && isCompletedForDate(t, referenceIso))
    );
}
