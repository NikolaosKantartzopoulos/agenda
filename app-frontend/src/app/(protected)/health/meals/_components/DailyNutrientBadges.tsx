import { useState, type RefObject } from 'react';
import { Box, Chip, IconButton, Stack, Typography } from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import { translate as tr } from '@/i18n/translate';
import type { DailyLogDto, DailyNutrientTargets, NutritionSection } from '../../_types/health-types';
import { useNutrientContributions } from '../../_components/NutrientContributionsDialog';
import {
    dailyNutrientAmounts,
    dailyNutrientColor,
    whoDailyNutrientDefaults,
} from '../../_utils/dailyNutrients';
import MissingNutrientDetailsDialog from './MissingNutrientDetailsDialog';

const nutrientEmojis = {
    sodiumMilligrams: '🧂',
    saturatedFatGrams: '🧈',
    addedSugarsGrams: '🍬',
    fiberGrams: '🌾',
    potassiumMilligrams: '🍌',
    magnesiumMilligrams: '🌰',
} satisfies Record<keyof DailyNutrientTargets, string>;

function PartialNutritionWarning({ nutrition, savedLog, pendingFoodChangesRef }: {
    nutrition: NutritionSection;
    savedLog?: DailyLogDto | null;
    pendingFoodChangesRef?: RefObject<Promise<void>>;
}) {
    const [showMissingDetails, setShowMissingDetails] = useState(false);

    return (
        <Box>
            <Typography component="span" variant="caption" role="status" color="text.secondary">
                {tr("Daily totals are partial because some entries are missing nutrient data.")}
            </Typography>
            <IconButton
                size="small"
                aria-label={tr("Missing nutrient data")}
                aria-haspopup="dialog"
                onClick={() => setShowMissingDetails(true)}
                sx={{ ml: 0.25, verticalAlign: 'middle' }}
            >
                <InfoOutlinedIcon fontSize="small" />
            </IconButton>
            {showMissingDetails && (
                <MissingNutrientDetailsDialog
                    nutrition={nutrition}
                    savedLog={savedLog}
                    pendingFoodChangesRef={pendingFoodChangesRef}
                    onClose={() => setShowMissingDetails(false)}
                />
            )}
        </Box>
    );
}

export default function DailyNutrientBadges({
    nutrition,
    maintenanceCalories,
    targetFiberGrams,
    overrides,
    savedLog,
    pendingFoodChangesRef,
}: {
    nutrition: NutritionSection;
    maintenanceCalories: number;
    targetFiberGrams: number;
    overrides: DailyNutrientTargets | null | undefined;
    savedLog?: DailyLogDto | null;
    pendingFoodChangesRef?: RefObject<Promise<void>>;
}) {
    const { renderContributionTrigger, contributionDialog } = useNutrientContributions(nutrition);
    const defaults = whoDailyNutrientDefaults(maintenanceCalories);
    const badges = dailyNutrientAmounts(nutrition)
        .flatMap(({ key, kind, label, unit, amount, partial }) => {
            const target = overrides?.[key] ?? (key === 'fiberGrams' ? targetFiberGrams : defaults[key]);
            const color = amount != null && (!partial || kind === 'limit')
                ? dailyNutrientColor(amount, target, kind)
                : null;
            const showMagnesium = key === 'magnesiumMilligrams' && amount != null;
            if (!color && !partial && !showMagnesium) return [];
            const recorded = amount == null ? '—' : Math.round(amount * 10) / 10;
            const nutrientLabel = label();
            return [{
                key,
                label: nutrientLabel,
                target,
                unit,
                name: partial ? tr("{0} · Partial", [nutrientLabel]) : nutrientLabel,
                ratio: `${recorded} / ${target} ${unit}`,
                partial,
                color,
            }];
        });
    if (badges.length === 0) return null;

    return (
        <Stack spacing={0.5}>
            <Box
                sx={{
                    display: 'grid',
                    gap: 1,
                    gridTemplateColumns: {
                        xs: 'repeat(2, minmax(0, 1fr))',
                        sm: 'repeat(auto-fill, minmax(min(100%, 12rem), 1fr))',
                    },
                }}
            >
                {badges.map(({ key, label, name, ratio, color, target, unit }) => renderContributionTrigger({
                    key: key === 'fiberGrams' ? 'fiber' : key, label, target, unit,
                }, (triggerProps) => (
                    <Chip
                        {...triggerProps}
                        color={color ?? 'default'}
                        size="small"
                        variant="filled"
                        sx={(theme) => ({
                            width: '100%',
                            minWidth: 0,
                            height: 'auto',
                            minHeight: 32,
                            borderRadius: 1.5,
                            fontWeight: 700,
                            textAlign: 'center',
                            '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: 2 },
                            '& .MuiChip-label': {
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'space-between',
                                alignSelf: 'stretch',
                                gap: 0.25,
                                width: '100%',
                                minWidth: 0,
                                px: 1,
                                py: 0.5,
                                whiteSpace: 'normal',
                                overflowWrap: 'anywhere',
                                overflow: 'visible',
                            },
                            ...theme.applyStyles('dark', {
                                backgroundColor: color
                                    ? theme.alpha((theme.vars || theme).palette[color].main, 0.22)
                                    : 'action.hover',
                                color: 'text.primary',
                            }),
                        })}
                        label={
                            <>
                                <span><span aria-hidden="true">{nutrientEmojis[key]}&nbsp;</span>{name}</span>
                                <span>{ratio}</span>
                            </>
                        }
                    />
                )))}
            </Box>
            {badges.some((badge) => badge.partial) && (
                <PartialNutritionWarning
                    nutrition={nutrition}
                    savedLog={savedLog}
                    pendingFoodChangesRef={pendingFoodChangesRef}
                />
            )}
            {contributionDialog}
        </Stack>
    );
}
