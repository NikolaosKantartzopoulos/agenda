'use client';

import * as React from 'react';
import { decomposeColor, getContrastRatio, useTheme } from '@mui/material/styles';
import type { ChartOptions, ChartType, DefaultDataPoint } from 'chart.js';
import type { ChartProps } from 'react-chartjs-2';
import { Bar as AppBar, Doughnut as AppDoughnut, Line as AppLine, Scatter as AppScatter } from '@/components/AppChart';
import { asChartOptions } from '@/lib/chartjs';
import { readableTextColor } from '@/lib/ui/contrast';

type Props<T extends ChartType, D, L> = Omit<ChartProps<T, D, L>, 'type'>;

function darkChartColor<T>(value: T, background: string, channels: number[]): T {
    function adjust(color: unknown) {
        if (typeof color !== 'string' || !/^(?:#|rgba?\()/.test(color)) return color;

        const [red, green, blue, opacity = 1] = decomposeColor(color).values;
        const rgb = [red, green, blue];
        const composite = rgb.map((channel, index) => channel * opacity + channels[index] * (1 - opacity));
        if (getContrastRatio(`rgb(${composite.join(',')})`, background) >= 3) return color;

        return readableTextColor(`rgb(${rgb.join(',')})`, background);
    }

    return (Array.isArray(value) ? value.map(adjust) : adjust(value)) as T;
}

function withHealthChartColors<T extends 'bar' | 'line' | 'scatter' | 'doughnut'>(
    type: T,
    Chart: <D, L>(props: Props<T, D, L>) => React.JSX.Element,
) {
    return function HealthChart<D = DefaultDataPoint<T>, L = unknown>(props: Props<T, D, L>) {
        const { palette } = useTheme();
        const { data, options } = props;
        const dark = palette.mode === 'dark';
        const background = palette.background.paper;
        const text = palette.text.primary;
        const divider = palette.divider;

        const colors = React.useMemo(() => {
            if (!dark) return { data, options };

            const channels = decomposeColor(background).values;
            const datasets = data.datasets.map((dataset) => {
                const line = ((dataset as { type?: ChartType }).type ?? type) === 'line';
                return {
                    ...dataset,
                    ...('borderColor' in dataset && {
                        borderColor: darkChartColor(dataset.borderColor, background, channels),
                    }),
                    ...(!line && 'backgroundColor' in dataset && {
                        backgroundColor: darkChartColor(dataset.backgroundColor, background, channels),
                    }),
                    ...('pointBackgroundColor' in dataset && {
                        pointBackgroundColor: darkChartColor(dataset.pointBackgroundColor, background, channels),
                    }),
                    ...('pointBorderColor' in dataset && {
                        pointBorderColor: darkChartColor(dataset.pointBorderColor, background, channels),
                    }),
                };
            });
            const scales: NonNullable<ChartOptions<'line'>['scales']> = {
                x: {},
                y: {},
                ...options?.scales as ChartOptions<'line'>['scales'],
            };
            return {
                data: { ...data, datasets },
                options: asChartOptions<T>({
                    ...options,
                    color: text,
                    borderColor: divider,
                    ...(type !== 'doughnut' && {
                        scales: Object.fromEntries(Object.entries(scales).map(([axis, scale]) => [
                            axis,
                            {
                                ...scale,
                                ticks: { color: text, ...scale?.ticks },
                                title: { color: text, ...scale?.title },
                                grid: { color: divider, ...scale?.grid },
                                border: { color: divider, ...scale?.border },
                            },
                        ])),
                    }),
                    plugins: {
                        ...options?.plugins,
                        legend: {
                            ...options?.plugins?.legend,
                            labels: { color: text, ...options?.plugins?.legend?.labels },
                        },
                    },
                }),
            };
        }, [background, dark, data, divider, options, text]);

        return <Chart {...props} {...colors} />;
    };
}

export const Bar = withHealthChartColors('bar', AppBar);
export const Line = withHealthChartColors('line', AppLine);
export const Scatter = withHealthChartColors('scatter', AppScatter);
export const Doughnut = withHealthChartColors('doughnut', AppDoughnut);
