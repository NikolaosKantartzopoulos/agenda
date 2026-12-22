export const CALENDAR_HREF = '/calendar';

export function isCalendarTourRoute(pathname: string): boolean {
    return pathname === CALENDAR_HREF || pathname.startsWith(`${CALENDAR_HREF}/`);
}
