
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Suggest a notification date based on the distance between `now` and the event date.
 *
 * Rules:
 *  - if event in 3 days or less   → notify 1 day earlier
 *  - if event in 10 days or less  → notify 3 days earlier
 *  - if event in 30 days or less  → notify 1 week earlier
 *  - if event in 60 days or less  → notify 2 weeks earlier
 *  - else                         → notify 3 weeks earlier
 *
 * Returns a Date in the same timezone as the JS runtime (keeps the same time of day).
 */
export function suggestNotificationDate(eventDate: Date, now: Date = new Date()): Date {
    const MS_PER_DAY = 24 * 60 * 60 * 1000;

    const diffMs = eventDate.getTime() - now.getTime();
    const diffDays = diffMs / MS_PER_DAY;

    let offsetDays: number;
    if (diffDays <= 3) offsetDays = 1;
    else if (diffDays <= 10) offsetDays = 3;
    else if (diffDays <= 30) offsetDays = 7;
    else if (diffDays <= 60) offsetDays = 14;
    else offsetDays = 21;

    // Calculate and clamp to BEFORE event date
    const notifyTs = eventDate.getTime() - offsetDays * MS_PER_DAY;

    // If somehow notify >= event, move 1 hour earlier
    if (notifyTs >= eventDate.getTime()) {
        return new Date(eventDate.getTime() - 60 * 60 * 1000);
    }

    return new Date(notifyTs);
}
/**
 * Round a Date UP to the next 15-minute boundary.
 * E.g. 10:07 → 10:15, 10:15 → 10:30, 10:00 → 10:15.
 * Useful as a default event time so the event is always in the near future.
 */
export function roundUpToNext15Min(date2: Date): Date {
    const ms = date2.getTime();
    const fifteenMin = 15 * 60 * 1000;
    return new Date(Math.ceil(ms / fifteenMin) * fifteenMin + fifteenMin);
}

/**
 * Format a Date into a value suitable for <input type="datetime-local" />.
 * Example output: "2025-12-31T18:30"
 */
export function toLocalDateTimeInputValue(date3: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    const year = date3.getFullYear();
    const month = pad(date3.getMonth() + 1);
    const day = pad(date3.getDate());
    const hours = pad(date3.getHours());
    const minutes = pad(date3.getMinutes());
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Convenience: take the current value from a datetime-local input (local time),
 * and return a suggested notification datetime-local string.
 *
 * If the input is invalid, returns an empty string.
 */
export function suggestNotificationInputFromLocal(
    eventLocalValue: string,
    now: Date = new Date()
): string {
    if (!eventLocalValue) return '';
    const eventDate = new Date(eventLocalValue);
    if (Number.isNaN(eventDate.getTime())) return '';
    const notifyDate = suggestNotificationDate(eventDate, now);
    return toLocalDateTimeInputValue(notifyDate);
}
