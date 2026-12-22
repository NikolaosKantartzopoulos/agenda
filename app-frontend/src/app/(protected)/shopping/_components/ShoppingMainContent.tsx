'use client';

import { useLayoutEffect } from 'react';
import { Alert, Box, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { translate as tr } from '@/i18n/translate';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { readStoredBoolean, readStoredEnum } from '@/lib/prefs/storage';
import { useStoredBooleanPreference, useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';
import type { ShoppingItemLayout } from '../_hooks/useShoppingItemColumns';
import type { UseShoppingMainPageResult } from '../_hooks/useShoppingMainPage';
import ShoppingMiniNavbar from './ShoppingMiniNavbar';
import ShoppingBoardToolbar from './ShoppingBoardToolbar';
import ShoppingBoardDesktop from './ShoppingBoardDesktop';
import ShoppingBoardMobile from './ShoppingBoardMobile';
import ShoppingDisplaySettings from './ShoppingDisplaySettings';
import { ShoppingEditDialog } from './ShoppingEditDialog';

const ITEM_LAYOUTS = ['wrap', 'columns'] as const;

export default function ShoppingMainContent({
    uiError,
    clearError,
    tree,
    loading,
    error,
    filter,
    setFilter,
    query,
    setQuery,
    pageSearchRef,
    flatMode,
    setFlatMode,
    counts,
    onToggle,
    onEdit,
    itemEditor,
    onSearchKeyDown,
    flatForView,
    isSearching,
}: UseShoppingMainPageResult) {
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
    const [itemLayout, setItemLayout] = useStoredEnumPreference<ShoppingItemLayout>(
        PREF_KEYS.shoppingMainItemLayout,
        'columns',
        ITEM_LAYOUTS,
    );
    const [tallItems, setTallItems] = useStoredBooleanPreference(PREF_KEYS.shoppingMainTallItems, false);
    const [leftAlignGridItems, setLeftAlignGridItems] = useStoredBooleanPreference(
        PREF_KEYS.shoppingMainGridItemsLeftAligned,
        true,
    );
    const [categoryColumns, setCategoryColumns] = useStoredBooleanPreference(
        PREF_KEYS.shoppingMainCategoryColumns,
        false,
    );

    useLayoutEffect(() => {
        if (readStoredBoolean(PREF_KEYS.shoppingMainCategoryColumns) !== null) return;

        // Preserve the category layout from before it had its own setting.
        const previousLayout = readStoredEnum(PREF_KEYS.shoppingMainItemLayout, ITEM_LAYOUTS);
        setCategoryColumns(previousLayout === 'columns');
    }, [setCategoryColumns]);

    const boardProps = {
        tree,
        loading,
        filter,
        flatMode,
        setFlatMode,
        onToggle,
        onEdit,
        flatForView,
        isSearching,
        itemLayout,
    };

    return (
        <Box
            onKeyDown={onSearchKeyDown}
            sx={{
                '--shopping-item-extra-height': tallItems ? '8px' : '0px',
                '--shopping-grid-item-alignment': leftAlignGridItems ? 'flex-start' : 'center',
                py: isDesktop ? 0.75 : 0.5,
                px: 0,
                display: 'grid',
                gridTemplateColumns: '1fr',
                gap: isDesktop ? 1 : 0.75,
                width: '100%',
                position: 'relative',
            }}
        >
            <ShoppingMiniNavbar />

            {uiError && (
                <Alert severity={uiError.severity} onClose={clearError} sx={{ py: 0.25 }}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? ` — ${uiError.description}` : null}
                </Alert>
            )}

            <Box
                sx={{
                    position: isDesktop ? 'static' : 'sticky',
                    top: isDesktop ? undefined : 0,
                    zIndex: isDesktop ? undefined : (t) => t.zIndex.appBar - 1,
                    bgcolor: isDesktop ? 'transparent' : 'background.default',
                    backdropFilter: isDesktop ? undefined : 'blur(8px)',
                    py: isDesktop ? 0 : 0.5,
                    mx: isDesktop ? 0 : -0.25,
                    px: isDesktop ? 0 : 0.25,
                }}
            >
                <ShoppingBoardToolbar
                    filter={filter}
                    setFilter={setFilter}
                    query={query}
                    setQuery={setQuery}
                    pageSearchRef={pageSearchRef}
                    counts={counts}
                    settings={
                        <ShoppingDisplaySettings
                            categoryColumns={categoryColumns}
                            setCategoryColumns={setCategoryColumns}
                            itemLayout={itemLayout}
                            setItemLayout={setItemLayout}
                            leftAlignGridItems={leftAlignGridItems}
                            setLeftAlignGridItems={setLeftAlignGridItems}
                            tallItems={tallItems}
                            setTallItems={setTallItems}
                        />
                    }
                    dense={!isDesktop}
                />
            </Box>

            {error && (
                <Typography color="error" variant="body2">
                    {error}
                </Typography>
            )}

            {isDesktop ? (
                <ShoppingBoardDesktop {...boardProps} categoryColumns={categoryColumns} />
            ) : (
                <ShoppingBoardMobile {...boardProps} />
            )}
            <ShoppingEditDialog {...itemEditor} title={tr("Edit item")} showEmoji />
        </Box>
    );
}
