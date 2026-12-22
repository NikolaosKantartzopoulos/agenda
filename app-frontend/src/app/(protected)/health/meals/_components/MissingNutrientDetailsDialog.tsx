import { useId, type RefObject } from 'react';
import NextLink from 'next/link';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Link, Stack, Typography } from '@mui/material';

import { useMeContext } from '@/contexts/me-context';
import { getAppLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import { useHealthFoodEntriesQuery } from '../../_hooks/useHealthQueries';
import type { DailyLogDto, FoodEntryNutritionDetails, NutritionSection } from '../../_types/health-types';
import { dailyFiberAmount, dailyFoodsWithMissingNutrients, foodNutrientAmount } from '../../_utils/dailyNutrients';
import { useCopyDailyMealNutrients } from '../_hooks/useDailyMealMutations';
import { dailyLogMealRows, hasUntrackedFood, loggedFoodLabel } from '../_utils/mealTotals';

export default function MissingNutrientDetailsDialog({ nutrition, savedLog, pendingFoodChangesRef, onClose }: {
    nutrition: NutritionSection;
    savedLog?: DailyLogDto | null;
    pendingFoodChangesRef?: RefObject<Promise<void>>;
    onClose: () => void;
}) {
    const titleId = useId();
    const { activeTeamId, userContextData } = useMeContext();
    const username = userContextData?.currentUser?.username;
    const savedLogDate = savedLog?.logDate;
    const copyNutrients = useCopyDailyMealNutrients(activeTeamId, username, savedLogDate ?? '', pendingFoodChangesRef);
    const savedFoodIds = new Set(savedLog?.nutrition.loggedFoods?.map(({ id }) => id));
    const numberFormat = new Intl.NumberFormat(getAppLocale(), { maximumSignificantDigits: 15 });
    const foods = dailyFoodsWithMissingNutrients(nutrition);
    const { data: catalog } = useHealthFoodEntriesQuery(activeTeamId, foods.length > 0);
    const catalogById = new Map(catalog?.map((food) => [food.uuid, food]));
    const textEntries = dailyLogMealRows(nutrition).filter((row) => !row.food);
    const dietDescription = nutrition.dietDescription?.trim();
    if (dietDescription && textEntries.length === 0) {
        textEntries.push({ key: 'diet-description', label: dietDescription });
    }
    const totalsDiffer = !dietDescription && hasUntrackedFood(nutrition);
    const fiberTotalMissing = dailyFiberAmount(nutrition).partial;
    const logEditHref = savedLogDate ? `/health/${savedLogDate}/edit` : undefined;
    const reasons = [
        totalsDiffer && tr("The saved daily totals differ from the sum of the logged portions."),
        fiberTotalMissing && tr("The daily fiber total is missing."),
    ].filter((reason): reason is string => Boolean(reason));

    return (
        <Dialog open onClose={onClose} aria-labelledby={titleId} fullWidth maxWidth="sm">
            <DialogTitle id={titleId}>{tr("Missing nutrient data")}</DialogTitle>
            <DialogContent dividers>
                {foods.length > 0 && logEditHref && (
                    <Typography variant="body2" color="text.secondary">
                        {tr("Copy available catalog values to fill blank nutrients in a logged portion. Values shown are per portion.")}
                    </Typography>
                )}
                <Stack component="ul" spacing={1.5} sx={{ pl: 2.5, my: 1 }}>
                    {foods.map(({ item, missing }) => {
                        const { uuid } = item.food;
                        const currentFood = catalogById.get(uuid);
                        const unavailable = catalog !== undefined && !currentFood;
                        const href = unavailable ? logEditHref : `/health/meals/food-entries/${uuid}/edit`;
                        const details: FoodEntryNutritionDetails = {};
                        const copyPreview = currentFood ? missing.flatMap(({ key, label, unit }) => {
                            if (key === 'fiberGrams' || item.food.body.details?.[key] != null) return [];
                            const value = foodNutrientAmount(currentFood.body, 1, key);
                            if (value == null) return [];
                            details[key] = value;
                            return [`${label()} ${numberFormat.format(value)} ${unit}`];
                        }) : [];

                        return (
                            <li key={item.id}>
                                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                                    {href ? (
                                        <Link component={NextLink} href={href} prefetch={false}>{loggedFoodLabel(item)}</Link>
                                    ) : loggedFoodLabel(item)}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {missing.map(({ label }) => label()).join(', ')}
                                </Typography>
                                {savedFoodIds.has(item.id) && activeTeamId && username && copyPreview.length > 0 && (
                                    <Stack spacing={0.25} sx={{ alignItems: 'flex-start', mt: 0.5 }}>
                                        <Typography variant="caption" color="text.secondary">
                                            {tr("From catalog: {0}", [copyPreview.join(', ')])}
                                        </Typography>
                                        <Button
                                            size="small"
                                            variant="outlined"
                                            disabled={copyNutrients.isPending}
                                            onClick={() => copyNutrients.mutate({ loggedFoodId: item.id, uuid, details })}
                                        >
                                            {tr("Copy missing values")}
                                        </Button>
                                    </Stack>
                                )}
                                {savedFoodIds.has(item.id) && currentFood && copyPreview.length === 0 && (
                                    <Typography variant="caption" color="text.secondary">
                                        {tr("No listed values are available to copy from the catalog.")}
                                    </Typography>
                                )}
                                {unavailable && (
                                    <Typography variant="caption" color="text.secondary">
                                        {tr("This food is no longer in the catalog.")}
                                    </Typography>
                                )}
                            </li>
                        );
                    })}
                    {textEntries.map(({ key, label }) => (
                        <li key={key}>
                            <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                                {logEditHref ? (
                                    <Link component={NextLink} href={logEditHref} prefetch={false}>{label}</Link>
                                ) : label}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {tr("Logged as text, without per-food nutrient values.")}
                            </Typography>
                        </li>
                    ))}
                    {reasons.map((reason) => (
                        <Typography key={reason} component="li" variant="body2">{reason}</Typography>
                    ))}
                </Stack>
            </DialogContent>
            <DialogActions>
                {logEditHref && (
                    <Button component={NextLink} href={logEditHref} prefetch={false}>{tr("Edit daily log")}</Button>
                )}
                <Button onClick={onClose}>{tr("Close")}</Button>
            </DialogActions>
        </Dialog>
    );
}
