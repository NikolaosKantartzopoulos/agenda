import type { ChartData, ChartOptions, ChartType } from 'chart.js';

/** Narrow Chart.js config objects without fighting mixed dataset types. */
export function asChartData<T extends ChartType>(data: unknown): ChartData<T> {
    return data as ChartData<T>;
}

export function asChartOptions<T extends ChartType>(options: unknown): ChartOptions<T> {
    return options as ChartOptions<T>;
}
