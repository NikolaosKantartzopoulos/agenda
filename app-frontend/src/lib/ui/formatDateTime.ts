import { formatDayOfWeekShort } from '@/i18n/formatters';

type FormatDateOptions = {
    showDayOfWeek?: boolean;
};

const pad = (value: number) => String(value).padStart(2, '0');

function parseDisplayDate(value: string | Date): Date {
    // ISO dates identify a calendar day. Timestamps are displayed in local time.
    return typeof value === 'string'
        ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T12:00:00` : value)
        : value;
}

export function formatDate(value: string | Date | null | undefined, options?: FormatDateOptions): string {
    if (!value) return '';
    const date = parseDisplayDate(value);
    if (Number.isNaN(date.getTime())) return typeof value === 'string' ? value : '';

    const datePart = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${pad(date.getFullYear() % 100)}`;
    return options?.showDayOfWeek === false ? datePart : `${formatDayOfWeekShort(date)} ${datePart}`;
}

export function formatTime(value: Date): string {
    return `${pad(value.getHours())}:${pad(value.getMinutes())}`;
}

export function formatDateTime(value: string | Date | null | undefined, options?: FormatDateOptions): string {
    if (!value) return '';
    const date = parseDisplayDate(value);
    if (Number.isNaN(date.getTime())) return typeof value === 'string' ? value : '';

    return `${formatDate(date, options)}, ${formatTime(date)}`;
}
