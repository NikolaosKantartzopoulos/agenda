import { translate as tr } from '@/i18n/translate';
import type { Theme } from '@mui/material/styles';
import { readableTextColor } from '@/lib/ui/contrast';
import type { MacroRangeDto } from '../_types/health-types';
import { findMacroGramTier, type MacroGramField } from './macroColor';

export type CellStyle = {
    bgcolor: string;
    color: string;
    border?: string;
};

export const HEALTH_CELL = {
    green: { bgcolor: '#c8e6c9', color: '#1b5e20' },
    yellow: { bgcolor: '#fff9c4', color: '#795700' },
    red: { bgcolor: '#ffcdd2', color: '#b71c1c' },
    white: { bgcolor: '#ffffff', color: '#212121', border: '1px solid #e0e0e0' },
    gray: { bgcolor: '#bdbdbd', color: '#212121' },
    black: { bgcolor: '#212121', color: '#ffffff' },
    neutral: { bgcolor: 'transparent', color: 'inherit' },
    orange: { bgcolor: '#ffe0b2', color: '#923800' },
} as const satisfies Record<string, CellStyle>;

export const healthErrorTextColor = (theme: Theme) =>
    theme.palette.mode === 'dark' ? '#ef9a9a' : theme.palette.error.main;

export function foodContributionSegmentColors(index: number, mode: 'light' | 'dark') {
    // Step around the hue wheel so neighboring foods have distinct colors.
    const hue = (215 + index * 137.5) % 360;
    return mode === 'dark'
        ? { bgcolor: `hsl(${hue}, 42%, 32%)`, color: '#fff' }
        : { bgcolor: `hsl(${hue}, 55%, 76%)`, color: '#212121' };
}

export function cellSx(style: CellStyle) {
    // Keep semantic and comparative hues, with subdued fills and readable text in dark mode.
    const darkStyle = style.bgcolor === HEALTH_CELL.neutral.bgcolor
        ? style
        : style.bgcolor === HEALTH_CELL.white.bgcolor
            ? { bgcolor: 'background.paper', color: 'text.secondary' }
            : style.bgcolor === HEALTH_CELL.black.bgcolor
                ? style
                : {
                    bgcolor: `color-mix(in srgb, ${style.bgcolor} 25%, #121212)`,
                    color: `color-mix(in srgb, ${style.bgcolor} 30%, white)`,
                };
    return {
        bgcolor: (theme: Theme) => theme.palette.mode === 'dark' ? darkStyle.bgcolor : style.bgcolor,
        color: (theme: Theme) => theme.palette.mode === 'dark' ? darkStyle.color
            : style.bgcolor.startsWith('#') && style.color.startsWith('#')
                ? readableTextColor(style.color, style.bgcolor) : style.color,
        fontWeight: 600,
        ...(style.border ? {
            border: (theme: Theme) => theme.palette.mode === 'dark'
                ? `1px solid ${theme.palette.divider}`
                : style.border,
        } : {}),
    };
}

export function isEmptyMetricValue(value: number | null | undefined): boolean {
    return value == null || !Number.isFinite(value) || value === 0;
}

export function emptyMetricCellStyle(): CellStyle {
    return HEALTH_CELL.white;
}

function tierName(range: MacroRangeDto): string {
    return range.rangeName.toLowerCase();
}

/** Cell color for a calorie tier name (settings table + macro grams). */
export function macroTierRowStyle(rangeName: string): CellStyle {
    const tier = rangeName.toLowerCase();
    if (tier.includes('very low')) return HEALTH_CELL.white;
    if (tier.includes('surplus')) return HEALTH_CELL.red;
    if (tier.includes('normal') || tier.includes('maintenance')) return HEALTH_CELL.green;
    if (tier.includes('high')) return HEALTH_CELL.orange;
    if (tier.includes('low')) return HEALTH_CELL.yellow;
    return HEALTH_CELL.neutral;
}

function macroGramBounds(
    range: MacroRangeDto,
    field: MacroGramField
): { min: number; max: number } {
    switch (field) {
        case 'fat':
            return { min: range.minFat, max: range.maxFat };
        case 'protein':
            return { min: range.minProtein, max: range.maxProtein };
        case 'carbs':
            return { min: range.minCarbs, max: range.maxCarbs };
        case 'fiber':
            return { min: range.minFiber, max: range.maxFiber };
    }
}

/** Below first tier min or above last tier max. */
function macroGramOutOfBandStyle(
    grams: number,
    macroRanges: MacroRangeDto[],
    field: MacroGramField
): CellStyle {
    const sorted = [...macroRanges].sort((a, b) => a.minCalories - b.minCalories);
    if (sorted.length === 0) return HEALTH_CELL.neutral;

    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const firstMin = macroGramBounds(first, field).min;
    const lastMax = macroGramBounds(last, field).max;

    if (grams < firstMin) return macroTierRowStyle(first.rangeName);
    if (grams > lastMax) return macroTierRowStyle(last.rangeName);
    return HEALTH_CELL.yellow;
}

/**
 * Macro columns: color by which tier band the grams fall into (not by consumed kcal).
 */
export function macroGramCellStyle(
    macroRanges: MacroRangeDto[],
    grams: number,
    field: MacroGramField
): CellStyle {
    if (isEmptyMetricValue(grams)) return emptyMetricCellStyle();
    const tier = findMacroGramTier(grams, macroRanges, field);
    if (tier) return macroTierRowStyle(tier.rangeName);
    return macroGramOutOfBandStyle(grams, macroRanges, field);
}

/** @deprecated First arg ignored; use macroGramCellStyle via wrappers below. */
export function macroCellStyle(
    _maintenanceCalories: number,
    macroRanges: MacroRangeDto[],
    value: number,
    _min: number,
    _max: number,
    field: MacroGramField = 'fat'
): CellStyle {
    return macroGramCellStyle(macroRanges, value, field);
}

export function proteinCellStyle(
    _maintenanceCalories: number,
    macroRanges: MacroRangeDto[],
    proteinGrams: number
): CellStyle {
    return macroGramCellStyle(macroRanges, proteinGrams, 'protein');
}

export function fatCellStyle(
    _maintenanceCalories: number,
    macroRanges: MacroRangeDto[],
    fatGrams: number
): CellStyle {
    return macroGramCellStyle(macroRanges, fatGrams, 'fat');
}

export function carbsCellStyle(
    _maintenanceCalories: number,
    macroRanges: MacroRangeDto[],
    carbsGrams: number
): CellStyle {
    return macroGramCellStyle(macroRanges, carbsGrams, 'carbs');
}

export function fiberCellStyle(
    _maintenanceCalories: number,
    macroRanges: MacroRangeDto[],
    fiberGrams: number
): CellStyle {
    return macroGramCellStyle(macroRanges, fiberGrams, 'fiber');
}

const CALORIE_MAINTENANCE_BAND = 350;

/** Net intake minus maintenance (distance from maintenance target). */
export function calorieBalance(net: number, maintenanceTarget: number): number {
    return net - maintenanceTarget;
}

/** Consumed kcal vs maintenance target. */
export function consumedCellStyle(consumed: number, maintenanceTarget: number): CellStyle {
    if (isEmptyMetricValue(consumed)) return emptyMetricCellStyle();
    if (consumed < maintenanceTarget - CALORIE_MAINTENANCE_BAND) return HEALTH_CELL.green;
    if (consumed < maintenanceTarget) return HEALTH_CELL.yellow;
    if (consumed <= maintenanceTarget + CALORIE_MAINTENANCE_BAND) return HEALTH_CELL.red;
    return HEALTH_CELL.black;
}

export function burnedCellStyle(burned?: number | null): CellStyle {
    if (isEmptyMetricValue(burned ?? null)) return emptyMetricCellStyle();
    return HEALTH_CELL.green;
}

/** Net = consumed − burned. */
export function netCellStyle(net: number, maintenanceTarget: number): CellStyle {
    if (isEmptyMetricValue(net)) return emptyMetricCellStyle();
    if (net <= maintenanceTarget) return HEALTH_CELL.green;
    if (net <= maintenanceTarget + 500) return HEALTH_CELL.yellow;
    return HEALTH_CELL.red;
}

/** Balance = net − maintenance (surplus/deficit vs target). */
export function balanceCellStyle(balance: number): CellStyle {
    if (!Number.isFinite(balance)) return emptyMetricCellStyle();
    if (balance < -CALORIE_MAINTENANCE_BAND) return HEALTH_CELL.green;
    if (balance < 0) return HEALTH_CELL.yellow;
    if (balance > 0 && balance < CALORIE_MAINTENANCE_BAND) return HEALTH_CELL.red;
    return HEALTH_CELL.black;
}

export function balanceChartColor(balance: number): string {
    return chartBarColor(balanceCellStyle(balance));
}

/** Chart.js bars have no cell border — white/transparent fills vanish on a white canvas. */
export function chartBarColor(style: CellStyle): string {
    if (style.bgcolor === HEALTH_CELL.white.bgcolor || style.bgcolor === HEALTH_CELL.neutral.bgcolor) {
        return HEALTH_CELL.gray.bgcolor;
    }
    return style.bgcolor;
}

/** Higher elevation → greener; lower → redder (absolute bands when no peer stats). */
export function elevationCellStyle(elevation: number | null | undefined): CellStyle {
    if (isEmptyMetricValue(elevation ?? null)) return emptyMetricCellStyle();
    const v = elevation as number;
    if (v < 200) return HEALTH_CELL.red;
    if (v < 400) return HEALTH_CELL.yellow;
    return HEALTH_CELL.green;
}

export function macroChartColor(
    _maintenanceCalories: number,
    macroRanges: MacroRangeDto[],
    value: number,
    _min: number,
    _max: number,
    field: MacroGramField
): string {
    return chartBarColor(macroGramCellStyle(macroRanges, value, field));
}

export function consumedChartColor(consumed: number, target: number): string {
    return chartBarColor(consumedCellStyle(consumed, target));
}

export function netChartColor(net: number, target: number): string {
    return chartBarColor(netCellStyle(net, target));
}

/** Macro min–max bands on settings table. */
export function macroTierBandStyle(): CellStyle {
    return { bgcolor: '#e8f5e9', color: '#1b5e20' };
}

/** Legend swatches for settings page. */
export const HEALTH_COLOR_LEGEND = [
    { get label() { return tr("Very Low tier"); }, style: HEALTH_CELL.white },
    { get label() { return tr("Low tier"); }, style: HEALTH_CELL.yellow },
    { get label() { return tr("Maintenance tier"); }, style: HEALTH_CELL.green },
    { get label() { return tr("High tier"); }, style: HEALTH_CELL.orange },
    { get label() { return tr("Surplus tier"); }, style: HEALTH_CELL.red },
    { get label() { return tr("Macro grams in tier band"); }, style: macroTierBandStyle() },
] as const;
