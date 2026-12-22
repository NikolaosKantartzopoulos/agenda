export const calendarKeys = {
    all: ['calendar'] as const,
    /** Series list with pastEntries=true — home pickers, calendar strip, create page title. */
    seriesStrip: (teamId: string) => [...calendarKeys.all, 'series-strip', teamId] as const,
};
