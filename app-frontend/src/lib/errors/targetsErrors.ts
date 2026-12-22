import { translate as tr } from '@/i18n/translate';
import { mapValidationUiError, NormalizedApiError } from '@/lib/errors/errorCore';

export type TargetsUiError = {
    title: string;
    description?: string;
    severity: 'info' | 'warning' | 'error';
    fieldErrors?: Record<string, string>;
};

const fallback = (e: NormalizedApiError): TargetsUiError => ({
    title: tr("Request failed"),
    description: e.message || tr("Please try again."),
    severity: e.severity,
});

export function mapTargetsError(err: NormalizedApiError): TargetsUiError {
    const code = (err.code ?? 'unknown_error').toLowerCase();

    switch (code) {
        case 'validation_error':
            return mapValidationUiError(err);

        case 'target_not_found':
            return { title: tr("Goal not found"), severity: 'info' };
        case 'target_period_required':
            return { title: tr("Period required"), description: tr("Choose daily or long-term."), severity: 'warning' };
        case 'target_period_invalid':
            return { title: tr("Invalid period"), description: err.message, severity: 'warning' };
        case 'target_weekly_unsupported':
            return { title: tr("Weekly goals unsupported"), severity: 'warning' };
        case 'target_longterm_only':
            return { title: tr("Long-term only"), description: err.message, severity: 'warning' };
        case 'target_failed_locked':
            return { title: tr("Goal is failed"), description: tr("This goal can no longer be edited."), severity: 'error' };
        case 'target_completed_locked':
            return { title: tr("Goal is completed"), description: tr("Completed goals are locked."), severity: 'error' };
        case 'target_concurrent_update':
            return {
                title: tr("Goal was updated elsewhere"),
                description: tr("Refresh the page and try again."),
                severity: 'warning',
            };
        case 'active_team_not_set':
            return { title: tr("No active team"), description: tr("Choose a team to continue."), severity: 'warning' };
        default:
            return fallback(err);
    }
}
