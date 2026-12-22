import { Box, ButtonBase, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

import { translate as tr } from '@/i18n/translate';
import type { FoodEntryBody, NutritionSection } from '../_types/health-types';
import {
    dailyFoodContributions,
    dailyNutritionMeterAmounts,
    foodContributionSegments,
    foodNutrientAmount,
    nutritionMeterGroups,
    type NutritionMeterDefinition,
    type NutritionMeterKey,
    type NutritionMeterTargets,
} from '../_utils/dailyNutrients';
import { foodContributionSegmentColors } from '../_utils/healthColors';
import {
    useNutrientContributions, type NutrientContribution, type RenderContributionTrigger,
} from './NutrientContributionsDialog';

const maxPercent = 150;
const targetPosition = `${100 / maxPercent * 100}%`;

type NutritionMeter = NutrientContribution & {
    key: NutritionMeterKey;
    amount: number | null | undefined;
    partial?: boolean;
};

type SwipePreview = { key: NutritionMeterKey; bar: HTMLButtonElement };

function meterPercent(amount: NutritionMeter['amount'], target: NutritionMeter['target']) {
    return amount != null && Number.isFinite(amount)
        && target != null && Number.isFinite(target) && target > 0
        ? Math.max(0, amount / target * 100)
        : null;
}

function NutritionMeterTrack({ percent, children }: { percent: number | null; children?: ReactNode }) {
    if (percent == null) {
        return <Box component="span" aria-hidden="true" sx={{ color: 'text.secondary' }}>—</Box>;
    }
    const showSegments = children != null;
    return (
        <Box component="span" aria-hidden="true" sx={{
            display: 'block', position: 'relative', width: '100%', height: showSegments ? 24 : 12,
            borderRadius: 1, bgcolor: 'action.selected', overflow: 'hidden',
        }}>
            <Box component="span" sx={{
                display: 'block', width: `${Math.min(percent, maxPercent) / maxPercent * 100}%`, height: '100%',
                bgcolor: showSegments ? 'action.disabled' : 'primary.main',
            }} />
            {children}
            <Box component="span" sx={{
                position: 'absolute',
                top: 0,
                bottom: showSegments ? 'auto' : 0,
                height: showSegments ? 3 : 'auto',
                left: targetPosition,
                transform: 'translateX(-50%)',
                width: '2px',
                bgcolor: 'text.primary',
            }} />
        </Box>
    );
}

function NutritionMeterScale() {
    return (
        <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'space-between', color: 'text.secondary' }}>
            <span>0%</span>
            <Box component="span" sx={{
                position: 'absolute',
                left: targetPosition,
                transform: 'translateX(-50%)',
            }}>
                100%
            </Box>
            <span>{maxPercent}%</span>
        </Box>
    );
}

const inlineMeterSx = {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 4em',
    alignItems: 'center',
    columnGap: 0.75,
};

export function FoodNutritionInlineMeter({ body, units, target, nutrient }: {
    body: FoodEntryBody;
    units: number;
    target: number;
    nutrient: NutritionMeterKey;
}) {
    const percent = meterPercent(foodNutrientAmount(body, units, nutrient), target);
    return (
        <Box sx={inlineMeterSx}>
            <Box>{percent != null && <NutritionMeterTrack percent={percent} />}</Box>
            <Box component="span" aria-label={percent == null ? tr("No data") : undefined}
                sx={{ textAlign: 'right', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                {percent == null ? '—' : `${Math.round(percent)}%`}
            </Box>
        </Box>
    );
}

function DailyNutritionMeterReading({ meter, nutrition, renderTrigger, barTextSize, swipePreviewOpen, onSwipePreview }: {
    meter: NutritionMeter;
    nutrition: NutritionSection;
    renderTrigger: RenderContributionTrigger;
    barTextSize: number;
    swipePreviewOpen: boolean;
    onSwipePreview: (preview: SwipePreview | null) => void;
}) {
    const swipeStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
    const ignoreGestureClick = useRef(false);
    const { label, amount, target, unit, partial } = meter;
    const percent = meterPercent(amount, target);
    const reading = amount != null && percent != null
        ? `${Math.round(amount * 10) / 10} / ${target} ${unit} · ${Math.round(percent)}%`
        : tr("No data");
    const readingTitle = partial ? tr("{0} · Partial", [reading]) : reading;

    function finishSwipe(event: PointerEvent<HTMLButtonElement>) {
        const start = swipeStart.current;
        if (start?.pointerId !== event.pointerId) return;
        swipeStart.current = null;
        const horizontal = Math.abs(event.clientX - start.x);
        const vertical = Math.abs(event.clientY - start.y);
        ignoreGestureClick.current = Math.max(horizontal, vertical) >= 12;
        if (horizontal >= 28 && horizontal > vertical * 1.4) {
            onSwipePreview({ key: meter.key, bar: event.currentTarget });
        }
    }

    return renderTrigger(meter, (triggerProps, previewOpen) => {
        const segments = (previewOpen || swipePreviewOpen) && percent != null
            ? foodContributionSegments(dailyFoodContributions(nutrition, meter.key, target).rows, maxPercent)
            : [];
        const showSegments = segments.length > 0;

        return (
            <ButtonBase
                {...triggerProps}
                aria-label={`${label} · ${readingTitle}`}
                onPointerDown={(event) => {
                    if (!event.isPrimary || event.button !== 0) return;
                    ignoreGestureClick.current = false;
                    if (percent == null || event.pointerType === 'mouse') return;
                    swipeStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
                    event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerUp={finishSwipe}
                onLostPointerCapture={(event) => {
                    if (swipeStart.current?.pointerId === event.pointerId) swipeStart.current = null;
                }}
                onClick={(event) => {
                    if (ignoreGestureClick.current && event.detail !== 0) {
                        ignoreGestureClick.current = false;
                        return;
                    }
                    onSwipePreview(null);
                    triggerProps.onClick();
                }}
                sx={{
                    width: '100%',
                    minHeight: 24,
                    justifyContent: 'flex-start',
                    borderRadius: 1,
                    touchAction: percent != null ? 'pan-y pinch-zoom' : undefined,
                    '&:hover': { bgcolor: 'action.hover' },
                    '&.Mui-focusVisible': { outline: '2px solid currentColor' },
                }}
            >
                <NutritionMeterTrack percent={percent}>
                    {showSegments ? (
                        <Box component="span" sx={{
                            display: 'flex',
                            position: 'absolute',
                            inset: 0,
                            '--app-current-text-size': `${barTextSize}px`,
                        }}>
                            {segments.map(({ id, title, visiblePercent }, index) => (
                                <Box component="span" key={id} sx={(theme) => ({
                                    width: `${visiblePercent / maxPercent * 100}%`,
                                    flexShrink: 0, minWidth: 0, lineHeight: '24px',
                                    fontWeight: 600, textIndent: '2px', textAlign: 'left',
                                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                    ...foodContributionSegmentColors(index, 'light'),
                                    ...theme.applyStyles('dark', foodContributionSegmentColors(index, 'dark')),
                                    '&:not(:last-child)': {
                                        boxShadow: `inset -1px 0 ${(theme.vars || theme).palette.background.paper}`,
                                    },
                                })}>
                                    {title}
                                </Box>
                            ))}
                        </Box>
                    ) : null}
                </NutritionMeterTrack>
            </ButtonBase>
        );
    }, readingTitle);
}

function NutritionMeterTable({ renderRow, showPercent = false }: {
    renderRow: (definition: NutritionMeterDefinition) => ReactNode;
    showPercent?: boolean;
}) {
    const groupLabels = [undefined, tr("Macronutrients"), tr("Micronutrients")];
    return (
        <TableContainer>
            <Table size="small" aria-label={tr("Nutrition")} sx={{
                tableLayout: showPercent ? 'fixed' : 'auto',
                '& td, & th': { px: 0.75, ...(showPercent && { py: 0.375, verticalAlign: 'middle' }) },
                '& tbody th': { pr: showPercent ? 0.75 : 1.5 },
                '& tbody + tbody > tr:first-of-type > *': { pt: showPercent ? 1 : 4 },
            }}>
                {showPercent ? (
                    <colgroup>
                        <col style={{ width: '42%' }} />
                        <col />
                        <col style={{ width: '4.75em' }} />
                    </colgroup>
                ) : (
                    <TableHead>
                        <TableRow>
                            <TableCell aria-label={tr("Nutrition")} sx={{ borderBottom: 0 }} />
                            <TableCell sx={{ width: '100%', minWidth: 112, borderBottom: 0, py: 0 }}>
                                <NutritionMeterScale />
                            </TableCell>
                        </TableRow>
                    </TableHead>
                )}
                {nutritionMeterGroups.map((group, index) => (
                    <TableBody key={group[0].key} aria-label={groupLabels[index]}>
                        {group.map(renderRow)}
                    </TableBody>
                ))}
            </Table>
        </TableContainer>
    );
}

function NutritionMeterLabel({ label, emoji, compact = false }: {
    label: string;
    emoji: string;
    compact?: boolean;
}) {
    return (
        <TableCell component="th" scope="row" sx={{ whiteSpace: compact ? 'normal' : 'nowrap' }}>
            <Box component="span" sx={{
                display: compact ? 'grid' : 'inline-grid',
                gridTemplateColumns: compact ? '1.25em minmax(0, 1fr)' : '1.25em max-content',
                columnGap: 0.5,
                overflowWrap: compact ? 'anywhere' : undefined,
            }}>
                <span aria-hidden="true">{emoji}</span>
                <span>{label}</span>
            </Box>
        </TableCell>
    );
}

export function FoodNutritionMeters({ body, units, targets }: {
    body: FoodEntryBody;
    units: number;
    targets: NutritionMeterTargets;
}) {
    return (
        <NutritionMeterTable showPercent renderRow={({ key, label, emoji }) => {
            const percent = meterPercent(foodNutrientAmount(body, units, key), targets[key]);
            return (
                <TableRow key={key}>
                    <NutritionMeterLabel label={label()} emoji={emoji} compact />
                    <TableCell>
                        {percent != null && <NutritionMeterTrack percent={percent} />}
                    </TableCell>
                    <TableCell
                        align="right"
                        aria-label={percent == null ? tr("No data") : undefined}
                        sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                    >
                        {percent == null ? '—' : `${Math.round(percent)}%`}
                    </TableCell>
                </TableRow>
            );
        }} />
    );
}

export default function DailyNutritionMeters({ nutrition, targets, barTextSize }: {
    nutrition: NutritionSection;
    targets: NutritionMeterTargets;
    barTextSize: number;
}) {
    const { renderContributionTrigger, contributionDialog } = useNutrientContributions(nutrition);
    const [swipePreview, setSwipePreview] = useState<SwipePreview | null>(null);
    const amounts = dailyNutritionMeterAmounts(nutrition);

    useEffect(() => {
        if (!swipePreview) return;
        const { bar } = swipePreview;
        const ownerDocument = bar.ownerDocument;
        const dismissOnOutsideTap = (event: globalThis.PointerEvent) => {
            if (event.isPrimary && event.button === 0 && !event.composedPath().includes(bar)) {
                setSwipePreview(null);
            }
        };
        ownerDocument.addEventListener('pointerup', dismissOnOutsideTap, true);
        return () => ownerDocument.removeEventListener('pointerup', dismissOnOutsideTap, true);
    }, [swipePreview]);

    return (
        <>
            <NutritionMeterTable renderRow={({ key, label, emoji, unit }) => {
                const name = label();
                return (
                    <TableRow key={key}>
                        <NutritionMeterLabel label={name} emoji={emoji} />
                        <TableCell>
                            <DailyNutritionMeterReading
                                meter={{ key, label: name, unit, target: targets[key], ...amounts[key] }}
                                nutrition={nutrition}
                                renderTrigger={renderContributionTrigger}
                                barTextSize={barTextSize}
                                swipePreviewOpen={swipePreview?.key === key}
                                onSwipePreview={setSwipePreview}
                            />
                        </TableCell>
                    </TableRow>
                );
            }} />
            {contributionDialog}
        </>
    );
}
