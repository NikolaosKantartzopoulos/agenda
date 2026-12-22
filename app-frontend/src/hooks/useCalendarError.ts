import useApiError, { UiError } from '@/hooks/useApiError';
import { mapCalendarError, CalendarUiError } from '@/lib/errors/calendarErrors';

export default function useCalendarError() {
    return useApiError<CalendarUiError>(mapCalendarError);
}

export type { CalendarUiError };
