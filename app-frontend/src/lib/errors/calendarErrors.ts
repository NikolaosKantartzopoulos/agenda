import { translate as tr } from '@/i18n/translate';
import { mapValidationUiError, NormalizedApiError } from '@/lib/errors/errorCore';

export type CalendarUiError = {
    title: string;
    description?: string;
    severity: 'info' | 'warning' | 'error';
    fieldErrors?: Record<string, string>;
};

const fallback = (e: NormalizedApiError): CalendarUiError => ({
    title: tr("Request failed"),
    description: e.message || tr("Please try again."),
    severity: e.severity,
});

export function mapCalendarError(err: NormalizedApiError): CalendarUiError {
    const code = (err.code ?? 'unknown_error').toLowerCase();
    const meta = (err.meta ?? {}) as Record<string, unknown>;

    const str = (v: unknown) => (typeof v === 'string' ? v : undefined);

    switch (code) {
        case 'validation_error':
            return mapValidationUiError(err);

        // generic validation
        case 'team_id_invalid':
            return { title: tr("Team is missing or invalid"), severity: 'warning' };
        case 'validation_team_id_mismatch':
            return { title: tr("Team mismatch"), description: tr("Wrong team for this resource."), severity: 'warning' };
        case 'validation_date_range_invalid':
            return { title: tr("Invalid date range"), severity: 'warning' };
        case 'event_end_before_start':
            return {
                title: tr("Invalid end time"),
                description: tr("End time must be on or after the event start."),
                severity: 'warning',
            };

        // series
        case 'series_not_found':
            return { title: tr("Event series not found"), severity: 'info' };
        case 'series_already_exists':
            return {
                title: tr("Series already exists"),
                description: tr("A series with that title already exists for this team."),
                severity: 'warning',
            };

        // events
        case 'event_not_found':
            return { title: tr("Event not found"), severity: 'info' };

        // participants
        case 'participant_user_not_found':
            return { title: tr("User not found"), severity: 'warning' };

        case 'data_integrity':
            return {
                title: tr("Conflict with existing data"),
                description: err.message || tr("This change conflicts with data that was updated elsewhere."),
                severity: 'warning',
            };
        case 'concurrent_update':
            return {
                title: tr("Calendar data was updated elsewhere"),
                description: tr("Refresh the page and try again."),
                severity: 'warning',
            };

        default:
            // If backend sends a nicer message, prefer it
            if (str(meta.hint)) {
                return {
                    title: err.message || tr("Request failed"),
                    description: String(meta.hint),
                    severity: err.severity,
                };
            }
            return fallback(err);
    }
}
