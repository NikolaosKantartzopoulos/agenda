import type { Plugin, PointElement } from 'chart.js';
import { clipArea, unclipArea } from 'chart.js/helpers';

type Segment = { startY: number; endY: number };
type FillSegment = Segment & { color: string; datasetIndex: number };
type FillSlice = Segment & { left: number; right: number; color: string };
type ColorRun = Pick<FillSlice, 'left' | 'right' | 'color'>;

const crossingFadeRadius = 8;

function yAt(segment: Segment, fraction: number) {
    return segment.startY + (segment.endY - segment.startY) * fraction;
}

function collectSlices(
    above: FillSlice[][],
    below: FillSlice[][],
    left: number,
    right: number,
    baseline: number,
    segments: FillSegment[],
) {
    // Line order can change only at a crossing, including crossings of zero.
    const boundaries = [0, 1];
    const lines = [...segments, { startY: baseline, endY: baseline }];
    for (const [index, line] of lines.entries()) {
        for (let previous = 0; previous < index; previous++) {
            const other = lines[previous];
            const startGap = line.startY - other.startY;
            const endGap = line.endY - other.endY;
            if (startGap * endGap < 0) boundaries.push(startGap / (startGap - endGap));
        }
    }
    boundaries.sort((a, b) => a - b);

    for (let index = 1; index < boundaries.length; index++) {
        const start = boundaries[index - 1];
        const end = boundaries[index];
        if (start === end) continue;

        const startX = left + (right - left) * start;
        const endX = end === 1 ? right : left + (right - left) * end;
        const middle = (start + end) / 2;
        const ranked = segments.map((segment) => ({ segment, distance: yAt(segment, middle) - baseline }));
        // Rank from the outside so lines crossing zero only add or remove the innermost slice.
        ranked.sort((a, b) => Math.abs(b.distance) - Math.abs(a.distance)
            || b.segment.datasetIndex - a.segment.datasetIndex);
        let aboveRank = 0;
        let belowRank = 0;
        for (const { segment, distance } of ranked) {
            if (distance === 0) continue;
            const bands = distance < 0 ? above : below;
            const rank = distance < 0 ? aboveRank++ : belowRank++;
            (bands[rank] ??= []).push({
                left: startX,
                right: endX,
                startY: yAt(segment, start),
                endY: yAt(segment, end),
                color: segment.color,
            });
        }
    }
}

function bandColor(ctx: CanvasRenderingContext2D, runs: ColorRun[]) {
    const first = runs[0];
    if (runs.length === 1) return first.color;

    const width = runs[runs.length - 1].right - first.left;
    const gradient = ctx.createLinearGradient(first.left, 0, first.left + width, 0);
    gradient.addColorStop(0, first.color);
    for (let index = 1; index < runs.length; index++) {
        const previous = runs[index - 1];
        const current = runs[index];
        const fade = previous.right === current.left
            ? Math.min(crossingFadeRadius, (previous.right - previous.left) / 2, (current.right - current.left) / 2)
            : 0;
        gradient.addColorStop((previous.right - fade - first.left) / width, previous.color);
        gradient.addColorStop((current.left + fade - first.left) / width, current.color);
    }
    gradient.addColorStop(1, runs[runs.length - 1].color);
    return gradient;
}

function drawBand(ctx: CanvasRenderingContext2D, baseline: number, slices: FillSlice[]) {
    const runs: ColorRun[] = [];
    let previous: FillSlice | undefined;
    ctx.beginPath();
    for (const slice of slices) {
        if (previous?.right !== slice.left) {
            if (previous) {
                ctx.lineTo(previous.right, baseline);
                ctx.closePath();
            }
            ctx.moveTo(slice.left, baseline);
        }
        ctx.lineTo(slice.left, slice.startY);
        ctx.lineTo(slice.right, slice.endY);

        const run = runs[runs.length - 1];
        if (run?.color === slice.color && run.right === slice.left) {
            run.right = slice.right;
        } else {
            runs.push({ left: slice.left, right: slice.right, color: slice.color });
        }
        previous = slice;
    }
    ctx.lineTo(slices[slices.length - 1].right, baseline);
    ctx.closePath();
    ctx.fillStyle = bandColor(ctx, runs);
    ctx.fill();
}

export const treasuryBalanceBands: Plugin<'line'> = {
    id: 'treasuryBalanceBands',
    beforeDatasetsDraw(chart) {
        const series = chart.getSortedVisibleDatasetMetas().flatMap(({ index, data }) => {
            const dataset = chart.data.datasets[index];
            const color = 'treasuryFillColor' in dataset ? dataset.treasuryFillColor : undefined;
            return typeof color === 'string' ? [{ color, datasetIndex: index, points: data as PointElement[] }] : [];
        });
        if (!series.length) return;

        const { ctx, chartArea } = chart;
        const baseline = chart.scales.y.getBasePixel();
        const referencePoints = series[0].points;
        const above: FillSlice[][] = [];
        const below: FillSlice[][] = [];
        for (let index = 1; index < referencePoints.length; index++) {
            const left = referencePoints[index - 1].x;
            const right = referencePoints[index].x;
            if (!(left < right)) continue;

            const segments = series.flatMap(({ color, datasetIndex, points }) => {
                const start = points[index - 1];
                const end = points[index];
                return start && end && !start.skip && !end.skip && Number.isFinite(start.y) && Number.isFinite(end.y)
                    ? [{ color, datasetIndex, startY: start.y, endY: end.y }]
                    : [];
            });
            collectSlices(above, below, left, right, baseline, segments);
        }
        clipArea(ctx, chartArea);
        for (const band of [...above, ...below]) drawBand(ctx, baseline, band);
        unclipArea(ctx);
    },
};
