'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import Link from 'next/link';
import {
    Alert,
    Box,
    Card,
    CardContent,
    Divider,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
    useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { useI18n, useT } from '@/i18n/I18nProvider';
import type { DeviceLanguage } from '@/i18n/locale';
import { getInSeasonWindow, getSeasonsCapabilities } from './_api/seasonal-produce-api';
import type { FruitsAndVegetablesSeasonDto } from './_types/seasonal-produce-types';
import LoadingSpinner from '@/components/LoadingSpinner';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';

type TypeFilter = 'none' | 'Fruits' | 'Vegetables' | 'Herbs' | 'Nuts' | 'All';

const TYPE_FILTERS = ['none', 'Fruits', 'Vegetables', 'Herbs', 'Nuts', 'All'] as const;
const TYPE_FILTER_BUTTONS = [
    { value: 'Fruits', label: 'seasonalProduce.fruits', emoji: '🍎' },
    { value: 'Vegetables', label: 'seasonalProduce.vegetables', emoji: '🥦' },
    { value: 'Herbs', label: 'seasonalProduce.herbs', emoji: '🌿' },
    { value: 'Nuts', label: 'seasonalProduce.nuts', emoji: '🥜' },
    { value: 'All', label: 'seasonalProduce.all', emoji: '🧺' },
] as const;

const WINDOW_DAYS = 15;

function parseIso(s: string): Date {
    return new Date(s);
}
function daysBetween(a: Date, b: Date) {
    const ms = b.getTime() - a.getTime();
    return Math.round(ms / 86_400_000);
}
function clamp(n: number, min: number, max: number) {
    return Math.min(max, Math.max(min, n));
}

function computeBar(entry: FruitsAndVegetablesSeasonDto, today: Date) {
    const start = parseIso(entry.seasonStartDate);
    const end = parseIso(entry.seasonEndDate);

    const wStart = new Date(today);
    wStart.setDate(today.getDate() - WINDOW_DAYS);
    const wEnd = new Date(today);
    wEnd.setDate(today.getDate() + WINDOW_DAYS);

    const segStart = new Date(Math.max(start.getTime(), wStart.getTime()));
    const segEnd = new Date(Math.min(end.getTime(), wEnd.getTime()));

    const totalDays = daysBetween(wStart, wEnd);
    const todayDays = clamp(daysBetween(wStart, today), 0, totalDays);
    const todayPct = (todayDays / totalDays) * 100;

    if (segEnd.getTime() < segStart.getTime()) {
        return { show: false, leftPct: 0, widthPct: 0, isNow: false, todayPct, start, end };
    }

    const startDays = clamp(daysBetween(wStart, segStart), 0, totalDays);
    const endDays = clamp(daysBetween(wStart, segEnd), 0, totalDays);

    const leftPct = (startDays / totalDays) * 100;
    const widthPct = ((endDays - startDays) / totalDays) * 100;
    const isNow = start.getTime() <= today.getTime() && end.getTime() >= today.getTime();

    return { show: true, leftPct, widthPct, isNow, todayPct, start, end };
}

function sortByProduceLang(items: FruitsAndVegetablesSeasonDto[], produceLang: DeviceLanguage) {
    return [...items].sort((a, b) => {
        const keyA = (produceLang === 'gr' ? a.nameGr : a.name).toLocaleLowerCase(produceLang === 'gr' ? 'el' : 'en');
        const keyB = (produceLang === 'gr' ? b.nameGr : b.name).toLocaleLowerCase(produceLang === 'gr' ? 'el' : 'en');
        return keyA.localeCompare(keyB, produceLang === 'gr' ? 'el' : 'en');
    });
}

function getType(it: FruitsAndVegetablesSeasonDto): string {
    return (it as { type?: string }).type ?? tr("Unknown");
}

export default function SeasonalProducePage() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const { language: produceLang, t } = useI18n();
    const [typeFilter, setTypeFilter] = useStoredEnumPreference<TypeFilter>(
        PREF_KEYS.infoSeasonalProduceTypeFilter,
        'none',
        TYPE_FILTERS,
    );

    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [items, setItems] = React.useState<FruitsAndVegetablesSeasonDto[]>([]);
    const [canManage, setCanManage] = React.useState(false);

    const today = React.useMemo(() => new Date(), []);

    React.useEffect(() => {
        (async () => {
            try {
                setLoading(true);
                setError(null);
                const [data, capabilities] = await Promise.all([
                    getInSeasonWindow(),
                    getSeasonsCapabilities(),
                ]);
                setItems(data);
                setCanManage(capabilities.canManage);
            } catch (e: unknown) {
                setError(e instanceof Error ? e.message : tr("Failed to load seasonal produce."));
            } finally {
                setLoading(false);
            }
        })();
    }, [today]);

    const filtered = React.useMemo(() => {
        if (typeFilter === 'none' || typeFilter === "All") return items;
        return items.filter((it) => getType(it) === typeFilter);
    }, [items, typeFilter]);

    const enriched = React.useMemo(
        () => filtered.map((it) => ({ it, bar: computeBar(it, today) })),
        [filtered, today],
    );

    const inSeasonNow = React.useMemo(() => {
        const only = enriched.filter(({ bar }) => bar.isNow).map(({ it }) => it);
        return sortByProduceLang(only, produceLang);
    }, [enriched, produceLang]);

    const upcoming = React.useMemo(() => {
        const only = enriched
            .filter(({ bar, it }) => !bar.isNow && parseIso(it.seasonStartDate).getTime() > today.getTime() && bar.show)
            .map(({ it }) => it);
        return sortByProduceLang(only, produceLang);
    }, [enriched, produceLang, today]);

    const handleType = (_: React.MouseEvent<HTMLElement>, v: TypeFilter | null) => v && setTypeFilter(v);

    return (
        <Box sx={{ p: { xs: 1, sm: 2 }, width: '100%' }}>
            <Box
                component="h1"
                sx={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}
            >
                {t('seasonalProduce.title')}
            </Box>
            <ToggleButtonGroup
                size="small"
                value={typeFilter}
                exclusive
                onChange={handleType}
                aria-label={tr("Type filter")}
                sx={(theme) => ({
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                    width: { xs: '100%', sm: 'fit-content' },
                    mx: 'auto',
                    mb: 1,
                    '& .MuiToggleButtonGroup-grouped': {
                        gap: 0.5,
                        marginLeft: 0,
                        maxHeight: { xs: 48, sm: 36 },
                        px: 1,
                        whiteSpace: 'nowrap',
                        [theme.breakpoints.down('sm')]: {
                            containerType: 'inline-size',
                            p: 0.5,
                        },
                    },
                })}
            >
                {TYPE_FILTER_BUTTONS.map(({ value, emoji, label }) => (
                    <ToggleButton key={value} value={value} aria-label={t(label)} title={t(label)}>
                        <Box
                            component="span"
                            aria-hidden="true"
                            data-fit-text=""
                            sx={{
                                fontSize: { xs: 'min(90cqw, 32px)', sm: 'inherit' },
                                lineHeight: { xs: 1.125, sm: 'inherit' },
                            }}
                        >
                            {emoji}
                        </Box>
                        <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                            {t(label)}
                        </Box>
                    </ToggleButton>
                ))}
            </ToggleButtonGroup>
            {loading && <LoadingSpinner centered sx={{ py: 6 }} />}
            {!loading && error && <Alert severity="error">{error}</Alert>}
            {!loading && !error && inSeasonNow.length === 0 && upcoming.length === 0 && (
                <Alert severity="info">{t('seasonalProduce.noItems')}</Alert>
            )}
            {!loading && !error && (inSeasonNow.length > 0 || upcoming.length > 0) && (
                <Stack spacing={isMobile ? 1 : 2}>
                    <SectionTable
                        title={t('seasonalProduce.inSeasonNow')}
                        items={inSeasonNow}
                        produceLang={produceLang}
                        today={today}
                        dense={isMobile}
                        canManage={canManage}
                    />
                    <SectionTable
                        title={t('seasonalProduce.upcoming')}
                        items={upcoming}
                        produceLang={produceLang}
                        today={today}
                        dense={isMobile}
                        canManage={canManage}
                    />
                </Stack>
            )}
            <Divider sx={{ my: isMobile ? 1 : 2 }} />
            <Typography variant="caption" sx={{
                color: "text.secondary"
            }}>
                {t('seasonalProduce.climateNote')}
            </Typography>
        </Box>
    );
}

function SectionTable({
    title,
    items,
    produceLang,
    today,
    dense = false,
    canManage = false,
}: {
    title: string;
    items: FruitsAndVegetablesSeasonDto[];
    produceLang: DeviceLanguage;
    today: Date;
    dense?: boolean;
    canManage?: boolean;
}) {
    const ROW_H = dense ? 14 : 18;
    const ROW_GAP = dense ? 6 : 8;
    const RAIL_H = items.length * ROW_H + Math.max(0, items.length - 1) * ROW_GAP;
    const BAR_H = dense ? 8 : 10;
    const BAR_Y_OFFSET = (ROW_H - BAR_H) / 2;

    const bars = React.useMemo(
        () => items.map((it) => ({ it, geo: computeBar(it, today) })),
        [items, today],
    );

    const todayPct = bars.length > 0 ? bars[0].geo.todayPct : 50;

    return (
        <Card variant="outlined">
            <CardContent sx={{ p: { xs: 1, sm: 1.5 } }}>
                <Typography
                    variant="subtitle2"
                    sx={{
                        fontWeight: 700,
                        mb: dense ? 0.5 : 1
                    }}>
                    {title}
                </Typography>

                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(56px, max-content) 1fr',
                        columnGap: 1,
                        alignItems: 'start',
                    }}
                >
                    <Stack spacing={ROW_GAP / 8} sx={{ pt: 0.5 }}>
                        {bars.map(({ it }) => {
                            const emoji = it.emoji ?? '';
                            const label = produceLang === 'gr' ? it.nameGr : it.name;
                            const rowContent = (
                                <>
                                    {emoji && (
                                        <span style={{ fontSize: dense ? '0.95rem' : '1.05rem', lineHeight: 1 }}>
                                            {emoji}
                                        </span>
                                    )}
                                    <Typography
                                        variant={dense ? 'body2' : 'body1'}
                                        sx={{
                                            fontWeight: 600,
                                            lineHeight: 1.2,
                                            maxWidth: 'min(42vw, 300px)',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {label}
                                    </Typography>
                                </>
                            );
                            return canManage ? (
                                <Box
                                    key={it.name}
                                    component={Link}
                                    href={`/info/seasonal-produce/update?name=${encodeURIComponent(it.name)}`}
                                    title={label}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 0.5,
                                        height: ROW_H,
                                        textDecoration: 'none',
                                        color: 'inherit',
                                        '&:hover': { textDecoration: 'underline' },
                                        pr: 0.5,
                                    }}
                                >
                                    {rowContent}
                                </Box>
                            ) : (
                                <Box
                                    key={it.name}
                                    title={label}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 0.5,
                                        height: ROW_H,
                                        pr: 0.5,
                                    }}
                                >
                                    {rowContent}
                                </Box>
                            );
                        })}
                    </Stack>

                    <Box sx={{ position: 'relative', height: RAIL_H }}>
                        {bars.map((_, idx) => (
                            <Box
                                key={`base-${idx}`}
                                sx={{
                                    position: 'absolute',
                                    left: 0,
                                    right: 0,
                                    top: idx * (ROW_H + ROW_GAP) + ROW_H / 2 - 1,
                                    height: 2,
                                    bgcolor: (theme) =>
                                        theme.palette.mode === 'dark'
                                            ? 'rgba(255,255,255,0.12)'
                                            : 'rgba(0,0,0,0.10)',
                                }}
                            />
                        ))}

                        {bars.map(({ it, geo }, idx) =>
                            geo.show ? (
                                <Box
                                    key={`bar-${it.name}`}
                                    sx={{
                                        position: 'absolute',
                                        left: `${geo.leftPct}%`,
                                        width: `${geo.widthPct}%`,
                                        top: idx * (ROW_H + ROW_GAP) + BAR_Y_OFFSET,
                                        height: BAR_H,
                                        borderRadius: 999,
                                        bgcolor: 'success.main',
                                        opacity: 0.95,
                                    }}
                                />
                            ) : null,
                        )}

                        <Box
                            sx={{
                                position: 'absolute',
                                left: `${todayPct}%`,
                                top: 0,
                                bottom: 0,
                                width: 2,
                                bgcolor: 'primary.main',
                            }}
                        />
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}
