'use client';

import { translate as tr } from '@/i18n/translate';
import CloseIcon from '@mui/icons-material/Close';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import { Box, ButtonBase, IconButton, Typography } from '@mui/material';
import { useEffect, useRef, useState, type PointerEvent } from 'react';

import type { FoodEntryDto } from '../../_types/health-types';
import type { NutritionMeterTargets } from '../../_utils/dailyNutrients';
import {
    foodMicronutrientSources,
    foodNutritionFlags,
    foodNutritionPace,
    type FoodNutritionFlagTargets,
    type MealMove,
    type MealTotals,
    type MealDisplayRow,
} from '../_utils/mealTotals';
import {
    foodCalorieColors,
    FoodNutritionBadges,
    FoodNutritionPreview,
    type FoodNutritionDisplayTargets,
} from './FoodNutritionPreview';

export type EatenMealNutrition = {
    calorieTargets: Pick<MealTotals, 'cals' | 'protein' | 'fiber'> | null;
    dailyTargets: FoodNutritionDisplayTargets;
    meterTargets: NutritionMeterTargets;
    warningTargets: FoodNutritionFlagTargets;
};

export const eatenMealGridColumns = 'auto fit-content(45%) minmax(0, 1fr) auto';

type MealDrag = {
    pointerId: number;
    from: string;
    x: number;
    y: number;
    startY: number;
};

function mealDropTarget(list: HTMLUListElement, drag: MealDrag): MealMove | null {
    const bounds = list.getBoundingClientRect();
    if (drag.x < bounds.left - 16 || drag.x > bounds.right + 16 ||
        drag.y < bounds.top - 16 || drag.y > bounds.bottom + 16 ||
        Math.abs(drag.startY - drag.y) < 4) return null;

    for (const row of list.querySelectorAll<HTMLElement>(':scope > [data-meal-key]')) {
        const { top, bottom } = row.getBoundingClientRect();
        if (drag.y > bottom && row !== list.lastElementChild) continue;
        const to = row.dataset.mealKey;
        if (!to || to === drag.from) return null;
        return { from: drag.from, to, side: drag.y < (top + bottom) / 2 ? 'before' : 'after' };
    }
    return null;
}

function mealScrollContainer(list: HTMLElement): Element | null {
    for (let parent = list.parentElement; parent; parent = parent.parentElement) {
        if (/(auto|scroll)/.test(getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight) {
            return parent;
        }
    }
    return document.scrollingElement;
}

function EatenMealPreview({ meal, entry, units, nutrition }: {
    meal: string;
    entry: FoodEntryDto;
    units: number;
    nutrition: EatenMealNutrition;
}) {
    const caloriePace = foodNutritionPace(entry.body, nutrition.calorieTargets);
    const flags = foodNutritionFlags(entry.body.details, nutrition.warningTargets);
    const sources = foodMicronutrientSources(entry.body.details, nutrition.dailyTargets);

    return (
        <FoodNutritionPreview
            entry={entry}
            calorieColor={foodCalorieColors[caloriePace]}
            caloriePace={caloriePace}
            flags={flags}
            micronutrientSources={sources}
            dailyTargets={nutrition.dailyTargets}
            meterTargets={nutrition.meterTargets}
            units={units}
            openOnClick
        >
            <ButtonBase disableRipple sx={{
                display: 'grid',
                gridColumn: '2 / 4',
                gridTemplateColumns: 'subgrid',
                minWidth: 0,
                alignSelf: 'stretch',
                alignItems: 'start',
                textAlign: 'start',
                touchAction: 'pan-y pinch-zoom',
                '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: -2 },
            }}>
                {flags.length + sources.length > 0 && (
                    <FoodNutritionBadges warnings={flags} sources={sources} />
                )}
                <Typography component="span" variant="body2" sx={{ gridColumn: 2, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                    {meal}
                </Typography>
            </ButtonBase>
        </FoodNutritionPreview>
    );
}

export default function EatenMealsList({
    meals,
    nutrition,
    onRemove,
    allowLegacyRemoval = false,
    removingMeal,
    onMove,
    reorderingDisabled = false,
}: {
    meals: MealDisplayRow[];
    nutrition: EatenMealNutrition;
    onRemove?: (meal: string) => void;
    allowLegacyRemoval?: boolean;
    removingMeal?: string | null;
    onMove: (move: MealMove) => void;
    reorderingDisabled?: boolean;
}) {
    const listRef = useRef<HTMLUListElement>(null);
    const dragRef = useRef<MealDrag | null>(null);
    const frameRef = useRef(0);
    const [dragging, setDragging] = useState<string | null>(null);
    const [dropTarget, setDropTarget] = useState<MealMove | null>(null);
    const canMove = meals.length > 1 && !reorderingDisabled;

    useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

    const clearDrag = () => {
        dragRef.current = null;
        cancelAnimationFrame(frameRef.current);
        setDragging(null);
        setDropTarget(null);
    };

    const beginDrag = (event: PointerEvent<HTMLButtonElement>, from: string) => {
        const list = listRef.current;
        if (!list || event.button !== 0 || !event.isPrimary || !canMove) return;
        const handle = event.currentTarget;
        handle.setPointerCapture(event.pointerId);
        dragRef.current = { pointerId: event.pointerId, from, x: event.clientX, y: event.clientY, startY: event.clientY };
        setDragging(from);

        const scrollContainer = mealScrollContainer(list);
        let lastTarget: MealMove | null = null;
        const updateDropTarget = () => {
            const drag = dragRef.current;
            if (!drag) return;
            if (!handle.hasPointerCapture(drag.pointerId)) {
                clearDrag();
                return;
            }
            const listBounds = list.getBoundingClientRect();
            if (scrollContainer && Math.abs(drag.startY - drag.y) >= 4 &&
                drag.x >= listBounds.left - 16 && drag.x <= listBounds.right + 16) {
                const bounds = scrollContainer === document.scrollingElement ? null : scrollContainer.getBoundingClientRect();
                const top = Math.max(bounds?.top ?? 0, 0);
                const bottom = Math.min(bounds?.bottom ?? window.innerHeight, window.innerHeight);
                const edge = Math.min(40, (bottom - top) / 4);
                if (drag.y >= top - edge && drag.y < top + edge) scrollContainer.scrollTop -= 8;
                if (drag.y <= bottom + edge && drag.y > bottom - edge) scrollContainer.scrollTop += 8;
            }
            const next = mealDropTarget(list, drag);
            if (lastTarget?.to !== next?.to || lastTarget?.side !== next?.side) {
                lastTarget = next;
                setDropTarget(next);
            }
            frameRef.current = requestAnimationFrame(updateDropTarget);
        };
        frameRef.current = requestAnimationFrame(updateDropTarget);
    };

    const endDrag = (event: PointerEvent<HTMLButtonElement>, drop: boolean) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        clearDrag();
        if (drop && canMove && listRef.current) {
            const move = mealDropTarget(listRef.current, { ...drag, x: event.clientX, y: event.clientY });
            if (move) onMove(move);
        }
    };

    if (meals.length === 0) {
        return (
            <Typography variant="body2" sx={{ gridColumn: '1 / -1', color: 'text.secondary' }}>
                {tr("Nothing logged yet.")}
            </Typography>
        );
    }

    return (
        <Box ref={listRef} component="ul" sx={{ display: 'grid', gridColumn: '1 / -1', gridTemplateColumns: 'subgrid', m: 0, pl: 0 }}>
            {meals.map(({ key, label: meal, food: entry, units }, index) => {
                const removable = onRemove && (entry || allowLegacyRemoval);
                const insertionSide = dropTarget?.to === key ? dropTarget.side : null;
                return (
                    <Box
                        key={key}
                        component="li"
                        data-meal-key={key}
                        sx={{
                            position: 'relative',
                            display: 'grid',
                            gridColumn: '1 / -1',
                            gridTemplateColumns: 'subgrid',
                            alignItems: 'start',
                            mb: 0.5,
                            opacity: dragging === key ? 0.55 : 1,
                            '&:last-of-type': { mb: 0 },
                            ...(insertionSide && {
                                '&::after': {
                                    content: '""',
                                    position: 'absolute',
                                    insetInline: 0,
                                    [insertionSide === 'before' ? 'top' : 'bottom']: -2,
                                    height: 2,
                                    bgcolor: 'primary.main',
                                    pointerEvents: 'none',
                                },
                            }),
                        }}
                    >
                        <IconButton
                            size="small"
                            aria-label={tr("Reorder {0}. Use Up or Down to move.", [meal])}
                            aria-keyshortcuts="ArrowUp ArrowDown"
                            aria-disabled={!canMove}
                            tabIndex={meals.length > 1 ? 0 : -1}
                            disableRipple
                            onPointerDown={(event) => beginDrag(event, key)}
                            onPointerMove={(event) => {
                                const drag = dragRef.current;
                                if (drag?.pointerId === event.pointerId) {
                                    drag.x = event.clientX;
                                    drag.y = event.clientY;
                                }
                            }}
                            onPointerUp={(event) => endDrag(event, true)}
                            onPointerCancel={(event) => endDrag(event, false)}
                            onLostPointerCapture={(event) => endDrag(event, false)}
                            onKeyDown={(event) => {
                                if (!canMove || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
                                event.preventDefault();
                                const up = event.key === 'ArrowUp';
                                const target = meals[index + (up ? -1 : 1)];
                                if (target) onMove({ from: key, to: target.key, side: up ? 'before' : 'after' });
                            }}
                            sx={{
                                gridColumn: 1,
                                mt: -0.5,
                                p: { xs: 0.875, md: 0.625 },
                                cursor: canMove ? (dragging === key ? 'grabbing' : 'grab') : 'default',
                                touchAction: canMove ? 'none' : 'auto',
                                '&[aria-disabled=true]': { color: 'action.disabled' },
                                '&.Mui-focusVisible': { bgcolor: 'action.focus' },
                            }}
                        >
                            <DragIndicatorIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                        {entry ? (
                            <EatenMealPreview meal={meal} entry={entry} units={units} nutrition={nutrition} />
                        ) : (
                            <Typography variant="body2" sx={{ gridColumn: 3, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                                {meal}
                            </Typography>
                        )}
                        {removable ? (
                            <IconButton
                                size="small"
                                aria-label={entry ? tr("Remove one {0}", [meal]) : tr("Remove {0}", [meal])}
                                disabled={removingMeal != null || reorderingDisabled}
                                onClick={() => onRemove?.(key)}
                                sx={{ gridColumn: 4, justifySelf: 'end', mt: -0.5, mr: -0.75 }}
                            >
                                <CloseIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                        ) : null}
                    </Box>
                );
            })}
        </Box>
    );
}
