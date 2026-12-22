'use client';

import type { ReactNode } from 'react';
import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import {
    InputAdornment,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import { useT } from '@/i18n/I18nProvider';
import type { FilterMode } from '../_utils/shoppingTreeHelpers';

type Counts = { total: number; selected: number; inactive: number };

type ShoppingBoardToolbarProps = {
    filter: FilterMode;
    setFilter: (value: FilterMode) => void;
    query: string;
    setQuery: (value: string) => void;
    pageSearchRef: (node: HTMLInputElement | null) => void;
    counts: Counts;
    settings: ReactNode;
    dense?: boolean;
};

const FILTER_META: Record<
    FilterMode,
    { label: string; countKey: keyof Counts; paletteKey: 'warning' | 'info' | 'success' }
> = {
    inactive: { get label() { return tr("Inactive"); }, countKey: 'inactive', paletteKey: 'warning' },
    all: { get label() { return tr("All"); }, countKey: 'total', paletteKey: 'info' },
    selected: { get label() { return tr("Selected"); }, countKey: 'selected', paletteKey: 'success' },
};

function filterButtonSx(mode: FilterMode, selected: boolean) {
    const key = FILTER_META[mode].paletteKey;
    return (theme: Theme) => {
        const main = theme.palette[key].main;
        const contrast = theme.palette[key].contrastText;
        const dark = theme.palette[key].dark;
        const isDark = theme.palette.mode === 'dark';

        if (selected) {
            return {
                bgcolor: `${main} !important`,
                color: `${contrast} !important`,
                borderColor: `${main} !important`,
                fontWeight: 700,
                boxShadow: `0 1px 2px ${alpha(main, 0.35)}`,
                '&:hover': {
                    bgcolor: `${dark} !important`,
                    borderColor: `${dark} !important`,
                },
            };
        }

        return {
            bgcolor: alpha(main, isDark ? 0.16 : 0.1),
            color: isDark ? theme.palette[key].light : dark,
            borderColor: alpha(main, isDark ? 0.55 : 0.45),
            fontWeight: 600,
            '&:hover': {
                bgcolor: alpha(main, isDark ? 0.26 : 0.18),
                borderColor: main,
            },
        };
    };
}

export default function ShoppingBoardToolbar({
    filter,
    setFilter,
    query,
    setQuery,
    pageSearchRef,
    counts,
    settings,
    dense = false,
}: ShoppingBoardToolbarProps) {
    const t = useT();

    return (
        <Stack
            direction={dense ? 'column' : { xs: 'column', md: 'row' }}
            spacing={dense ? 0.75 : 1}
            sx={{
                '--shopping-toolbar-radius': (theme) => theme.vars?.shape.borderRadius ?? `${theme.shape.borderRadius}px`,
                '--shopping-toolbar-control-height': dense ? '30px' : { xs: '30px', md: '34px' },
                width: '100%',
                alignItems: dense ? 'stretch' : { xs: 'stretch', md: 'center' },
            }}
        >
            <ToggleButtonGroup
                exclusive
                value={filter}
                onChange={(_, v: FilterMode | null) => v && setFilter(v)}
                size="small"
                aria-label={tr("Filter items")}
                sx={{
                    width: '100%',
                    flex: dense ? '0 0 auto' : { xs: '0 0 auto', md: '1 1 auto' },
                    gap: 0.5,
                    '& .MuiToggleButtonGroup-grouped': {
                        flex: 1,
                        minWidth: 0,
                        textTransform: 'none',
                        px: dense ? 0.5 : { xs: 0.5, sm: 1 },
                        py: 0,
                        height: 'var(--shopping-toolbar-control-height)',
                        borderRadius: 'var(--shopping-toolbar-radius) !important',
                        borderLeft: '1px solid !important',
                        marginLeft: '0 !important',
                        fontSize: dense ? '0.75rem' : '0.8125rem',
                    },
                }}
            >
                {(Object.keys(FILTER_META) as FilterMode[]).map((mode) => {
                    const meta = FILTER_META[mode];
                    const selected = filter === mode;
                    return (
                        <ToggleButton
                            key={mode}
                            value={mode}
                            aria-label={tr("show {0}", [mode])}
                            sx={filterButtonSx(mode, selected)}
                        >
                            {meta.label}&nbsp;
                            <Typography
                                component="span"
                                variant="caption"
                                sx={{
                                    opacity: selected ? 0.9 : 0.8,
                                    fontWeight: 700,
                                    fontSize: '0.7rem',
                                }}
                            >
                                ({counts[meta.countKey]})
                            </Typography>
                        </ToggleButton>
                    );
                })}
            </ToggleButtonGroup>

            <Stack
                direction="row"
                spacing={0.5}
                sx={{
                    alignItems: 'center',
                    width: '100%',
                    flex: dense ? '0 0 auto' : { xs: '0 0 auto', md: '0 0 298px' },
                }}
            >
                <SearchField
                    size="small"
                    placeholder={t('common.search')}
                    value={query}
                    onValueChange={setQuery}
                    inputRef={pageSearchRef}
                    clearButtonSx={{ width: { xs: 44, md: 28 } }}
                    sx={{
                        flex: 1,
                        minWidth: 0,
                        '& .MuiOutlinedInput-root': {
                            borderRadius: 'var(--shopping-toolbar-radius)',
                            height: 'var(--shopping-toolbar-control-height)',
                            fontSize: dense ? '0.8125rem' : undefined,
                        },
                        '& .MuiOutlinedInput-input': {
                            boxSizing: 'border-box',
                            height: '100%',
                            py: 0,
                        },
                    }}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start" sx={{ mr: 0.5 }}>
                                    <SearchIcon sx={{ fontSize: 18, opacity: 0.65 }} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />
                {settings}
            </Stack>
        </Stack>
    );
}
