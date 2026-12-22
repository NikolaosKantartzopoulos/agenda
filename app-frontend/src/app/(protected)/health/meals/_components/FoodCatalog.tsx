'use client';

import * as React from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';

import { normalizeGreek } from '@/lib/ui/utilities';
import type { FoodEntryDto } from '../../_types/health-types';
import type { mealNutritionTargets } from '../../_utils/dailyNutrients';
import { foodNutritionPace } from '../_utils/mealTotals';
import FoodAlphabetIndex, { foodInitialRowId } from './FoodAlphabetIndex';
import { foodCalorieColors, FoodNutritionChip } from './FoodNutritionPreview';

export default function FoodCatalog({
    entries,
    showFoodInitials,
    singleLine,
    calorieTargets: foodNutritionTargets,
    dailyTargets,
    warningTargets,
    meterTargets,
    onAdd,
    fullScreenOnMobile,
}: Pick<ReturnType<typeof mealNutritionTargets>, 'calorieTargets' | 'dailyTargets' | 'warningTargets' | 'meterTargets'> & {
    entries: FoodEntryDto[];
    showFoodInitials: boolean;
    singleLine: boolean;
    onAdd?: (entry: FoodEntryDto) => void;
    fullScreenOnMobile: boolean;
}) {
    const [foodAlphabetOpen, setFoodAlphabetOpen] = React.useState(false);
    const foodCatalogRef = React.useRef<HTMLDivElement | null>(null);
    const foodGroups = React.useMemo(() => {
        if (!showFoodInitials) {
            return [['', entries] as const];
        }

        const groups = new Map<string, FoodEntryDto[]>();
        for (const entry of entries) {
            const [initial = ''] = normalizeGreek(entry.title);
            const group = groups.get(initial);
            if (group) {
                group.push(entry);
            } else {
                groups.set(initial, [entry]);
            }
        }
        return Array.from(groups);
    }, [showFoodInitials, entries]);

    React.useLayoutEffect(() => {
        const catalog = foodCatalogRef.current;
        if (!showFoodInitials || !catalog) return;

        const grids = Array.from(catalog.querySelectorAll<HTMLElement>('[data-food-initial-grid]'));
        const measureColumns = () => {
            // A single max-content track measures the widest chip, including its badges and calories.
            catalog.setAttribute('data-measuring', '');
            const widths = grids.map((grid) => window.getComputedStyle(grid).width);
            catalog.removeAttribute('data-measuring');
            grids.forEach((grid, index) => grid.style.setProperty('--food-chip-width', widths[index]));
        };

        measureColumns();
        document.fonts.addEventListener('loadingdone', measureColumns);
        return () => document.fonts.removeEventListener('loadingdone', measureColumns);
    }, [showFoodInitials, foodGroups, dailyTargets, warningTargets]);

    return (
        <Box
            ref={foodCatalogRef}
            sx={{
                '& > [data-food-group] + [data-food-group]': { mt: 1.5 },
                '&[data-measuring] [data-food-initial-grid]': {
                    width: 'max-content',
                    gridTemplateColumns: 'max-content',
                },
            }}
        >
            {showFoodInitials && foodGroups.length > 0 && (
                <FoodAlphabetIndex
                    initials={foodGroups.map(([initial]) => initial)}
                    open={foodAlphabetOpen}
                    onClose={() => setFoodAlphabetOpen(false)}
                />
            )}
            {foodGroups.map(([initial, entries]) => (
                <Box
                    key={initial}
                    id={showFoodInitials ? foodInitialRowId(initial) : undefined}
                    data-food-group=""
                    sx={showFoodInitials ? {
                        display: 'grid',
                        gridTemplateColumns: '1.5rem minmax(0, 1fr)',
                        alignItems: 'start',
                        columnGap: 0.5,
                    } : undefined}
                >
                    {showFoodInitials && (
                        <Typography component="h2" variant="subtitle2" sx={{ fontWeight: 700 }}>
                            <ButtonBase
                                aria-haspopup="dialog"
                                onClick={() => setFoodAlphabetOpen(true)}
                                sx={{
                                    width: '100%',
                                    minHeight: 28,
                                    borderRadius: 1,
                                    '&:hover, &.Mui-focusVisible': { bgcolor: 'action.hover' },
                                }}
                            >
                                {initial.toUpperCase() || '#'}
                            </ButtonBase>
                        </Typography>
                    )}
                    <Box
                        data-food-initial-grid={showFoodInitials ? '' : undefined}
                        sx={showFoodInitials ? {
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, min(100%, var(--food-chip-width, 100%)))',
                            gap: 1,
                            '& > .MuiChip-root': { justifyContent: 'space-between' },
                        } : { display: 'flex', flexWrap: 'wrap', gap: 1 }}
                    >
                        {entries.map((entry) => {
                            const caloriePace = foodNutritionPace(entry.body, foodNutritionTargets);
                            return (
                                <FoodNutritionChip
                                    key={entry.uuid}
                                    entry={entry}
                                    color={foodCalorieColors[caloriePace]}
                                    caloriePace={caloriePace}
                                    warningTargets={warningTargets}
                                    dailyTargets={dailyTargets}
                                    meterTargets={meterTargets}
                                    onAdd={onAdd ? () => onAdd(entry) : undefined}
                                    fullScreenOnMobile={fullScreenOnMobile}
                                    singleLine={singleLine}
                                />
                            );
                        })}
                    </Box>
                </Box>
            ))}
        </Box>
    );
}
