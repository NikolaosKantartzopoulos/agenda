import { format } from 'date-fns';

export function compareDateRange(months: number, today = new Date()) {
    const from = new Date(today);
    from.setMonth(from.getMonth() - months);
    return {
        fromDate: format(from, 'yyyy-MM-dd'),
        toDate: format(today, 'yyyy-MM-dd'),
    };
}
