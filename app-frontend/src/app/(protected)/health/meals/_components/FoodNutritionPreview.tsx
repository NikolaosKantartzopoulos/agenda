'use client';

import * as React from 'react';
import CloseIcon from '@mui/icons-material/Close';
import { Box, Chip, Dialog, DialogContent, DialogTitle, IconButton, Popover, Stack, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';

import { translate as tr } from '@/i18n/translate';
import {
    FoodNutritionInlineMeter,
    FoodNutritionMeters,
} from '../../_components/DailyNutritionMeters';
import type { FoodEntryDto } from '../../_types/health-types';
import { isNutritionMeterKey, type NutritionMeterKey, type NutritionMeterTargets } from '../../_utils/dailyNutrients';
import { healthErrorTextColor } from '../../_utils/healthColors';
import { nutritionDetailFields } from '../food-entries/_utils/foodEntryImport';
import {
    foodMicronutrientSources,
    foodNutritionFlags,
    type FoodNutritionFlagTargets,
    type FoodNutritionPace,
} from '../_utils/mealTotals';

type FoodNutritionFlag = ReturnType<typeof foodNutritionFlags>[number];
type FoodMicronutrientSource = ReturnType<typeof foodMicronutrientSources>[number];
type NutritionDetailKey = (typeof nutritionDetailFields)[number]['key'];
const HOVER_PREVIEW_DELAY_MS = 400;
const previewMaxWidth = {
    xs: 'min(360px, calc(100vw - 32px))',
    md: 'min(720px, calc(100vw - 32px))',
};
export const foodCalorieColors = {
    'on-pace': 'success.main',
    'well-below': 'error.main',
    neutral: 'text.secondary',
};

export type FoodNutritionDisplayTargets = Partial<Record<
    'kcal' | 'carbs' | 'fat' | 'protein' | 'fiber' | NutritionDetailKey,
    number
>>;

const nutritionDetailSection = {
    totalSugarsGrams: 'carbs',
    addedSugarsGrams: 'carbs',
    saturatedFatGrams: 'fat',
    transFatGrams: 'fat',
    monounsaturatedFatGrams: 'fat',
    polyunsaturatedFatGrams: 'fat',
    sodiumMilligrams: 'other',
    potassiumMilligrams: 'other',
    calciumMilligrams: 'other',
    magnesiumMilligrams: 'other',
    ironMilligrams: 'other',
    vitaminDMicrograms: 'other',
} as const satisfies Record<(typeof nutritionDetailFields)[number]['key'], 'carbs' | 'fat' | 'other'>;

const nutritionDetailUnits = {
    totalSugarsGrams: 'g',
    addedSugarsGrams: 'g',
    saturatedFatGrams: 'g',
    transFatGrams: 'g',
    monounsaturatedFatGrams: 'g',
    polyunsaturatedFatGrams: 'g',
    sodiumMilligrams: 'mg',
    potassiumMilligrams: 'mg',
    calciumMilligrams: 'mg',
    magnesiumMilligrams: 'mg',
    ironMilligrams: 'mg',
    vitaminDMicrograms: 'µg',
} as const satisfies Record<(typeof nutritionDetailFields)[number]['key'], string>;

function NutritionRatio({
    amount,
    target,
    unit,
    percentage,
    warning = false,
}: {
    amount: number;
    target?: number;
    unit: string;
    percentage?: number;
    warning?: boolean;
}) {
    const format = (value: number) => String(Number.isInteger(value) ? value : Math.round(value * 10) / 10);
    return (
        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, whiteSpace: 'nowrap' }}>
            {percentage != null && <Box component="span" sx={{ minWidth: '2.5em', textAlign: 'right' }}>{percentage}%</Box>}
            <Box
                component="span"
                sx={{
                    display: 'inline-grid',
                    gridTemplateColumns: '36px 10px 36px 32px',
                    columnGap: 0.25,
                    alignItems: 'center',
                    textAlign: 'center',
                }}
            >
                <Box component="span" sx={{
                    display: 'inline-flex',
                    minWidth: 36,
                    height: 22,
                    boxSizing: 'border-box',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: 1,
                    borderColor: warning ? 'error.main' : 'divider',
                    borderRadius: 0.75,
                    px: 0.25,
                    fontWeight: 700,
                }}>
                    {format(amount)}
                </Box>
                {target != null ? (
                    <>
                        <Box component="span">/</Box>
                        <Box component="span" sx={{
                            display: 'inline-flex',
                            minWidth: 36,
                            height: 22,
                            boxSizing: 'border-box',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: 1,
                            borderColor: warning ? 'error.main' : 'divider',
                            borderRadius: 0.75,
                            px: 0.25,
                        }}>
                            {format(target)}
                        </Box>
                    </>
                ) : (
                    <>
                        <Box component="span" />
                        <Box component="span" />
                    </>
                )}
                <Box component="span" sx={{ textAlign: 'left' }}>{unit}</Box>
            </Box>
        </Box>
    );
}

export function FoodNutritionBadges({
    warnings,
    sources,
}: {
    warnings: FoodNutritionFlag[];
    sources: FoodMicronutrientSource[];
}) {
    const badges = [
        ...sources.map((badge) => ({ badge, color: 'success.main' })),
        ...warnings.map((badge) => ({ badge, color: 'error.main' })),
    ];
    return (
        <Box
            component="span"
            sx={{
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0,
                flexWrap: 'wrap',
                maxWidth: '100%',
                pointerEvents: 'none',
            }}
        >
            {badges.map(({ badge, color }) => (
                <Box
                    key={badge.key}
                    component="span"
                    role="img"
                    aria-label={badge.label}
                    data-fit-text
                    sx={{
                        position: 'relative',
                        display: 'grid',
                        placeItems: 'center',
                        width: 18,
                        height: 20,
                        fontSize: 11,
                        lineHeight: 1,
                        '&::after': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            right: 0,
                            width: 4,
                            height: 4,
                            borderRadius: '50%',
                            bgcolor: color,
                        },
                    }}
                >
                    {badge.icon}
                </Box>
            ))}
        </Box>
    );
}

function FoodPreviewMeterRow({ children, meter, desktopOnly = false }: {
    children?: React.ReactNode;
    meter?: React.ReactNode;
    desktopOnly?: boolean;
}) {
    return (
        <Box sx={{
            display: { xs: desktopOnly ? 'none' : 'block', md: 'grid' },
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            columnGap: 1.25,
            alignItems: 'center',
        }}>
            <Box sx={{ minWidth: 0 }}>{children}</Box>
            {meter != null && <Box sx={{ display: { xs: 'none', md: 'block' }, pl: 1 }}>{meter}</Box>}
        </Box>
    );
}

export function FoodNutritionPreview({
    entry,
    calorieColor,
    caloriePace,
    flags,
    micronutrientSources,
    dailyTargets,
    meterTargets,
    units = 1,
    placement = 'top',
    active,
    openOnClick = false,
    fullScreenOnMobile = false,
    swipeToOpen = true,
    children,
}: {
    entry: FoodEntryDto;
    calorieColor: string;
    caloriePace: FoodNutritionPace;
    flags: FoodNutritionFlag[];
    micronutrientSources: FoodMicronutrientSource[];
    dailyTargets: FoodNutritionDisplayTargets;
    meterTargets: NutritionMeterTargets;
    units?: number;
    placement?: 'top' | 'right-start';
    active?: boolean;
    openOnClick?: boolean;
    fullScreenOnMobile?: boolean;
    swipeToOpen?: boolean;
    children: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
}) {
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
    const dialogTitleId = React.useId();
    const [hoverOpen, setHoverOpen] = React.useState(false);
    const [activePreviewOpen, setActivePreviewOpen] = React.useState(false);
    const [preview, setPreview] = React.useState<{ anchor: HTMLElement; fullScreen: boolean } | null>(null);
    const fullScreenPreview = preview?.fullScreen === true;
    const swipeStart = React.useRef<{ pointerId: number; x: number; y: number } | null>(null);
    const ignoreGestureClick = React.useRef(false);
    const openPreview = (anchor: HTMLElement) => {
        const fullScreen = fullScreenOnMobile && !isDesktop;
        if (fullScreen) {
            const state = window.history.state;
            const nextState = { ...state, healthFoodPreview: dialogTitleId };
            if (state?.healthFoodPreview) {
                window.history.replaceState(nextState, '');
            } else {
                window.history.pushState(nextState, '');
            }
        }
        setHoverOpen(false);
        setPreview({ anchor, fullScreen });
    };
    const closePreview = () => {
        setHoverOpen(false);
        setPreview(null);
        if (fullScreenPreview && window.history.state?.healthFoodPreview === dialogTitleId) {
            window.history.back();
        }
    };
    React.useLayoutEffect(() => {
        if (!fullScreenPreview) return;
        const closeOnBack = (event: PopStateEvent) => {
            if (event.state?.healthFoodPreview === dialogTitleId) return;
            setHoverOpen(false);
            setPreview(null);
        };
        window.addEventListener('popstate', closeOnBack);
        return () => window.removeEventListener('popstate', closeOnBack);
    }, [dialogTitleId, fullScreenPreview]);
    React.useEffect(() => {
        setActivePreviewOpen(false);
        if (!active) return;
        const timer = window.setTimeout(() => setActivePreviewOpen(true), HOVER_PREVIEW_DELAY_MS);
        return () => window.clearTimeout(timer);
    }, [active, entry.uuid]);
    const { kcal, protein, carbs, fat, fiber } = entry.body;
    const details = nutritionDetailFields.flatMap(({ key, label }) => {
        const value = entry.body.details?.[key];
        const meterKey = isNutritionMeterKey(key) ? key : undefined;
        if (value == null && meterKey == null) return [];
        const flag = flags.find((flag) => flag.key === key);
        const unit = nutritionDetailUnits[key];
        return [{
            label: flag?.name ?? label().replace(/\s+\([^)]*\)$/, ''),
            value: value == null ? '—' : (
                <NutritionRatio
                    amount={value}
                    target={dailyTargets[key]}
                    unit={unit}
                    percentage={flag ? Math.round(flag.dailyShare * 100) : undefined}
                    warning={Boolean(flag)}
                />
            ),
            warningIcon: flag?.icon,
            indent: key === 'addedSugarsGrams' ? 2 : 1,
            section: nutritionDetailSection[key],
            meterKey,
            desktopOnly: value == null,
        }];
    });
    const sections = [
        {
            key: 'carbs',
            label: tr("Carbs"),
            icon: '🍞',
            total: <NutritionRatio amount={carbs} target={dailyTargets.carbs} unit="g" />,
            rows: [
                {
                    label: tr("Fiber"),
                    value: <NutritionRatio amount={fiber} target={dailyTargets.fiber} unit="g" />,
                    warningIcon: undefined,
                    indent: 1,
                    meterKey: 'fiber' as const,
                    desktopOnly: false,
                },
                ...details.filter((row) => row.section === 'carbs'),
            ],
        },
        {
            key: 'protein',
            label: tr("Protein"),
            icon: '🥩',
            total: <NutritionRatio amount={protein} target={dailyTargets.protein} unit="g" />,
            rows: [],
        },
        {
            key: 'fat',
            label: tr("Fat"),
            icon: '🥑',
            total: <NutritionRatio amount={fat} target={dailyTargets.fat} unit="g" />,
            rows: details.filter((row) => row.section === 'fat'),
        },
        {
            key: 'other',
            label: tr("Other nutrients"),
            icon: undefined,
            total: undefined,
            rows: details.filter((row) => row.section === 'other'),
        },
    ] as const;

    const renderMeter = (nutrient: NutritionMeterKey) => (
        <FoodNutritionInlineMeter body={entry.body} units={units} target={meterTargets[nutrient]} nutrient={nutrient} />
    );
    const previewContent = (
        <Stack spacing={0.75} useFlexGap>
            <FoodPreviewMeterRow meter={renderMeter('kcal')}>
                <Stack
                    direction="row"
                    spacing={1}
                    sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}
                >
                    <Typography
                        component="span"
                        variant="body2"
                        sx={{
                            display: fullScreenPreview ? 'none' : undefined,
                            flex: '1 1 auto',
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 700,
                        }}
                    >
                        {entry.emoji} {entry.title}
                    </Typography>
                    <Typography
                        component="span"
                        variant="body2"
                        sx={{
                            color: calorieColor === 'error.main' ? healthErrorTextColor : calorieColor,
                            flexShrink: 0,
                            fontWeight: 700,
                            whiteSpace: 'nowrap',
                        }}
                    >
                        <NutritionRatio
                            amount={kcal}
                            target={dailyTargets.kcal}
                            unit="kcal"
                            percentage={dailyTargets.kcal && dailyTargets.kcal > 0
                                ? Math.round((kcal / dailyTargets.kcal) * 100)
                                : undefined}
                        />
                    </Typography>
                </Stack>
            </FoodPreviewMeterRow>
            {sections.map(({ key, label, icon, total, rows }) => (
                <Stack key={key} spacing={0.25} useFlexGap sx={{
                    borderTop: 1,
                    borderColor: 'divider',
                    pt: 0.5,
                    ...(!fullScreenPreview && key === 'other' && rows.every(({ desktopOnly }) => desktopOnly) && {
                        display: { xs: 'none', md: 'flex' },
                    }),
                }}>
                    <FoodPreviewMeterRow meter={key === 'other' ? undefined : renderMeter(key)}>
                        <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                {icon && <span aria-hidden="true">{icon} </span>}
                                {label}
                            </Typography>
                            {total && (
                                <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                                    {total}
                                </Typography>
                            )}
                        </Stack>
                    </FoodPreviewMeterRow>
                    {rows.map(({ label, value, warningIcon, indent, meterKey, desktopOnly }) => (
                        <FoodPreviewMeterRow
                            key={label}
                            desktopOnly={desktopOnly && !fullScreenPreview}
                            meter={meterKey == null ? undefined : renderMeter(meterKey)}
                        >
                            <Stack
                                direction="row"
                                spacing={1}
                                sx={{ pl: indent, py: 0.25, justifyContent: 'space-between', alignItems: 'center' }}
                            >
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: warningIcon ? healthErrorTextColor : 'text.secondary',
                                        fontWeight: warningIcon ? 700 : undefined,
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {warningIcon && <span aria-hidden="true">{warningIcon} </span>}
                                    {label}
                                </Typography>
                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: warningIcon ? healthErrorTextColor : undefined,
                                        fontWeight: 600,
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {value}
                                </Typography>
                            </Stack>
                        </FoodPreviewMeterRow>
                    ))}
                </Stack>
            ))}
            {caloriePace === 'on-pace' ? (
                <Typography variant="caption" sx={{ color: 'success.main' }}>
                    {tr("Protein or fiber share matches or exceeds the calorie share.")}
                </Typography>
            ) : caloriePace === 'well-below' ? (
                <Typography variant="caption" sx={{ color: healthErrorTextColor }}>
                    {tr("Protein and fiber shares are both below half the calorie share.")}
                </Typography>
            ) : null}
            {micronutrientSources.length > 0 && (
                <Stack spacing={0.25} sx={{ borderTop: 1, borderColor: 'divider', pt: 0.5 }}>
                    {micronutrientSources.map(({ key, icon, label }) => (
                        <Typography key={key} variant="caption" sx={{
                            display: 'grid',
                            gridTemplateColumns: '20px minmax(0, 1fr)',
                            columnGap: 0.5,
                            color: 'success.main',
                            fontWeight: 600,
                        }}>
                            <Box component="span" aria-hidden="true" sx={{ textAlign: 'center' }}>{icon}</Box>
                            <span>{label}</span>
                        </Typography>
                    ))}
                </Stack>
            )}
            <Box sx={{ display: { md: 'none' }, borderTop: 1, borderColor: 'divider', pt: 1 }}>
                <FoodNutritionMeters body={entry.body} units={units} targets={meterTargets} />
            </Box>
        </Stack>
    );

    return (
        <>
            <Tooltip
                describeChild
                disableTouchListener
                disableFocusListener={fullScreenOnMobile && !isDesktop}
                disableHoverListener={fullScreenOnMobile && !isDesktop}
                enterDelay={HOVER_PREVIEW_DELAY_MS}
                enterNextDelay={HOVER_PREVIEW_DELAY_MS}
                placement={placement}
                open={active === undefined
                    ? hoverOpen && !preview
                    : isDesktop && active && activePreviewOpen && !preview}
                onOpen={() => setHoverOpen(!preview)}
                onClose={() => setHoverOpen(false)}
                slotProps={{
                    tooltip: {
                        sx: {
                            bgcolor: 'background.paper',
                            color: 'text.primary',
                            border: 1,
                            borderColor: 'divider',
                            boxShadow: 4,
                            borderRadius: 2,
                            minWidth: 200,
                            width: { md: previewMaxWidth.md },
                            maxWidth: previewMaxWidth,
                            boxSizing: 'border-box',
                            maxHeight: '70dvh',
                            overflowY: 'auto',
                            overscrollBehaviorY: 'contain',
                            p: 1.25,
                        },
                    },
                }}
                title={previewContent}
            >
                {React.cloneElement(children, {
                    ...(openOnClick && {
                        'aria-haspopup': 'dialog' as const,
                        'aria-expanded': preview != null,
                        onClick: (event: React.MouseEvent<HTMLElement>) => openPreview(event.currentTarget),
                    }),
                    onPointerDown: (event) => {
                        if (!swipeToOpen || !event.isPrimary || event.button !== 0) return;
                        ignoreGestureClick.current = false;
                        swipeStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
                        event.currentTarget.setPointerCapture(event.pointerId);
                    },
                    onPointerUp: (event) => {
                        const start = swipeStart.current;
                        if (start?.pointerId !== event.pointerId) return;
                        swipeStart.current = null;
                        const horizontal = Math.abs(event.clientX - start.x);
                        const vertical = Math.abs(event.clientY - start.y);
                        ignoreGestureClick.current = Math.max(horizontal, vertical) >= 12;
                        if (horizontal < 28 || horizontal <= vertical * 1.4) return;
                        openPreview(event.currentTarget);
                    },
                    onPointerCancel: (event) => {
                        if (swipeStart.current?.pointerId === event.pointerId) swipeStart.current = null;
                    },
                    onMouseDownCapture: (event) => {
                        if (!ignoreGestureClick.current) return;
                        event.preventDefault();
                        event.stopPropagation();
                    },
                    onClickCapture: (event) => {
                        if (!ignoreGestureClick.current || event.detail === 0) return;
                        ignoreGestureClick.current = false;
                        event.preventDefault();
                        event.stopPropagation();
                    },
                })}
            </Tooltip>
            {fullScreenPreview && (
                <Dialog
                    fullScreen
                    open
                    onClose={closePreview}
                    aria-labelledby={dialogTitleId}
                    slotProps={{ paper: { sx: { bgcolor: 'background.default', backgroundImage: 'none' } } }}
                >
                    <DialogTitle
                        component="div"
                        sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            gap: 1,
                            px: 2,
                            pt: 'max(16px, env(safe-area-inset-top))',
                            pb: 1,
                        }}
                    >
                        <Typography id={dialogTitleId} component="h2" variant="h6" sx={{ overflowWrap: 'anywhere' }}>
                            {entry.emoji} {entry.title}
                        </Typography>
                        <IconButton aria-label={tr("Close")} onClick={closePreview} sx={{ flexShrink: 0 }}>
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>
                    <DialogContent
                        dividers
                        sx={{ px: 2, pb: 'max(16px, env(safe-area-inset-bottom))', overscrollBehaviorY: 'contain' }}
                    >
                        {previewContent}
                    </DialogContent>
                </Dialog>
            )}
            {preview && !fullScreenPreview && (
                <Popover
                    open
                    anchorEl={preview.anchor}
                    onClose={(_, reason) => {
                        if (reason === 'backdropClick' && ignoreGestureClick.current) return;
                        closePreview();
                    }}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                    slotProps={{
                        backdrop: {
                            onPointerDown: () => { ignoreGestureClick.current = false; },
                        },
                        paper: {
                            role: 'dialog',
                            'aria-label': entry.title,
                            'aria-modal': true,
                            tabIndex: 0,
                            sx: {
                                width: { xs: 'max-content', md: previewMaxWidth.md },
                                minWidth: 'min(280px, calc(100vw - 32px))',
                                maxWidth: previewMaxWidth,
                                maxHeight: 'min(60dvh, 420px)',
                                overflowY: 'auto',
                                overscrollBehaviorY: 'contain',
                                borderRadius: 2,
                                p: 1.25,
                            },
                        },
                    }}
                >
                    {previewContent}
                </Popover>
            )}
        </>
    );
}

export function FoodNutritionChip({
    entry,
    color,
    caloriePace,
    warningTargets,
    dailyTargets,
    meterTargets,
    onAdd,
    fullScreenOnMobile,
    singleLine = false,
}: {
    entry: FoodEntryDto;
    color: string;
    caloriePace: FoodNutritionPace;
    warningTargets: FoodNutritionFlagTargets;
    dailyTargets: FoodNutritionDisplayTargets;
    meterTargets: NutritionMeterTargets;
    onAdd?: () => void;
    fullScreenOnMobile: boolean;
    singleLine?: boolean;
}) {
    const flags = foodNutritionFlags(entry.body.details, warningTargets);
    const micronutrientSources = foodMicronutrientSources(entry.body.details, dailyTargets);
    const hasBadges = flags.length + micronutrientSources.length > 0;
    const calorieTextColor = color === 'error.main' ? healthErrorTextColor : color;
    const calories = <Box component="small" className="food-chip-calories">{entry.body.kcal}</Box>;
    return (
        <FoodNutritionPreview
            entry={entry}
            calorieColor={color}
            caloriePace={caloriePace}
            flags={flags}
            micronutrientSources={micronutrientSources}
            dailyTargets={dailyTargets}
            meterTargets={meterTargets}
            openOnClick={!onAdd}
            fullScreenOnMobile={fullScreenOnMobile}
            swipeToOpen={Boolean(onAdd)}
        >
            <Chip
                label={
                    <>
                        <Box
                            component="span"
                            sx={singleLine ? {
                                minWidth: 0,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            } : { overflowWrap: 'anywhere' }}
                        >
                            {entry.emoji} {entry.title}
                        </Box>
                        {hasBadges && (
                            <FoodNutritionBadges warnings={flags} sources={micronutrientSources} />
                        )}
                        {!onAdd && calories}
                    </>
                }
                onClick={onAdd}
                onDelete={onAdd}
                deleteIcon={calories}
                variant="outlined"
                size="small"
                sx={{
                    touchAction: 'pan-y pinch-zoom',
                    minHeight: 28,
                    height: 'auto',
                    maxWidth: '100%',
                    borderRadius: 1,
                    '& .MuiChip-label': {
                        display: 'flex',
                        flex: onAdd ? undefined : 1,
                        alignItems: 'center',
                        minWidth: singleLine ? 0 : undefined,
                        flexWrap: singleLine ? 'nowrap' : 'wrap',
                        whiteSpace: singleLine ? 'nowrap' : 'normal',
                        gap: 0.25,
                        px: 0.75,
                        py: '3px',
                    },
                    '& .food-chip-calories': {
                        color: calorieTextColor,
                        flexShrink: 0,
                        fontWeight: 600,
                        lineHeight: 1,
                        ml: onAdd ? 0.5 : 'auto',
                        mr: 0.5,
                        '&:hover': { color: calorieTextColor },
                    },
                }}
            />
        </FoodNutritionPreview>
    );
}
