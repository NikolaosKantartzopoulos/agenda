import { translate as tr } from '@/i18n/translate';
import { mapValidationUiError, NormalizedApiError } from '@/lib/errors/errorCore';

export type HealthUiError = {
    title: string;
    description?: string;
    severity: 'info' | 'warning' | 'error';
    fieldErrors?: Record<string, string>;
};

const fallback = (e: NormalizedApiError): HealthUiError => ({
    title: tr("Request failed"),
    description: e.message || tr("Please try again."),
    severity: e.severity,
});

export function mapHealthError(err: NormalizedApiError): HealthUiError {
    const code = (err.code ?? 'unknown_error').toLowerCase();

    switch (code) {
        case 'validation_error':
            return mapValidationUiError(err);

        case 'daily_log_not_found':
            return { title: tr("Daily log not found"), severity: 'info' };
        case 'team_not_found':
            return { title: tr("Team not found"), description: tr("Choose a valid active team."), severity: 'warning' };
        case 'daily_log_already_exists':
            return { title: tr("Log already exists"), description: tr("A log for this date already exists."), severity: 'warning' };
        case 'log_date_mismatch':
            return { title: tr("Date mismatch"), description: tr("URL date and form date must match."), severity: 'warning' };
        case 'user_targets_not_found':
            return { title: tr("Targets not found"), description: tr("Set up health targets first."), severity: 'info' };
        case 'macro_range_not_found':
            return { title: tr("Macro range not found"), severity: 'info' };
        case 'validation_request_required':
            return { title: tr("Invalid request"), severity: 'warning' };
        case 'active_team_not_set':
            return { title: tr("No active team"), description: tr("Choose a team to continue."), severity: 'warning' };
        case 'data_integrity':
            return {
                title: tr("Conflict with existing data"),
                description: err.message || tr("This change conflicts with data that was updated elsewhere."),
                severity: 'warning',
            };
        default:
            return fallback(err);
    }
}
