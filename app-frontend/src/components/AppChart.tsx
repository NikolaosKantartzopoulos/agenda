'use client';

import { useLayoutEffect, useMemo } from 'react';
import { Chart, type ChartType, type DefaultDataPoint } from 'chart.js';
import {
    Bar as BarChart,
    Doughnut as DoughnutChart,
    Line as LineChart,
    Pie as PieChart,
    Scatter as ScatterChart,
    type ChartProps,
} from 'react-chartjs-2';
import { useTypographyPreferences } from '@/lib/prefs/useTypographyPreferences';
import { asChartOptions } from '@/lib/chartjs';

type Props<T extends ChartType, D, L> = Omit<ChartProps<T, D, L>, 'type'>;

function withTypography<T extends ChartType>(
    ChartComponent: <D, L>(props: Props<T, D, L>) => React.JSX.Element,
) {
    return function AppChart<D = DefaultDataPoint<T>, L = unknown>(props: Props<T, D, L>) {
        const { textSize, headerSize } = useTypographyPreferences();

        // Chart.js measures canvas text in pixels and uses its default font for ticks and legends.
        useLayoutEffect(() => {
            Chart.defaults.font.size = Number(textSize);
        }, [textSize]);

        const options = useMemo(() => {
            const plugins = props.options?.plugins;
            if (!plugins?.title && !plugins?.subtitle) return props.options;

            const size = Number(headerSize);
            return asChartOptions<T>({
                ...props.options,
                plugins: {
                    ...plugins,
                    ...(plugins.title && { title: { ...plugins.title, font: { ...plugins.title.font, size } } }),
                    ...(plugins.subtitle && { subtitle: { ...plugins.subtitle, font: { ...plugins.subtitle.font, size } } }),
                },
            });
        }, [props.options, headerSize]);

        return <ChartComponent key={`${textSize}-${headerSize}`} {...props} options={options} />;
    };
}

export const Bar = withTypography<'bar'>(BarChart);
export const Doughnut = withTypography<'doughnut'>(DoughnutChart);
export const Line = withTypography<'line'>(LineChart);
export const Pie = withTypography<'pie'>(PieChart);
export const Scatter = withTypography<'scatter'>(ScatterChart);
