'use client';

import * as React from 'react';
import { Box, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
    shoppingItemColumnsSx,
    useShoppingItemColumns,
    type ShoppingItemLayout,
} from '../_hooks/useShoppingItemColumns';
import type {
    CategoryWithTreeDto,
    ItemId,
    SubcategoryWithItemsDto,
} from '../_types/shopping-types';
import type { FilterMode } from '../_utils/shoppingTreeHelpers';
import { ShoppingItemChip } from './ShoppingItemChip';

type Density = 'compact' | 'comfortable';

type ShoppingCategoryCardProps = {
    cat: CategoryWithTreeDto;
    filter: FilterMode;
    onToggle: (itemId: ItemId) => void;
    onEdit: (itemId: ItemId) => void;
    itemLayout: ShoppingItemLayout;
    density?: Density;
    /** Mobile: full-bleed section without card chrome */
    variant?: 'card' | 'section';
};

function filterItems(items: SubcategoryWithItemsDto['items'], filter: FilterMode) {
    return items.filter(
        (it) => filter === 'all' || (filter === 'selected' ? it.isSelected : !it.isSelected)
    );
}

export function ShoppingCategoryCard({
    cat,
    filter,
    onToggle,
    onEdit,
    itemLayout,
    density = 'compact',
    variant = 'card',
}: ShoppingCategoryCardProps) {
    const visibleSubs = React.useMemo(
        () =>
            cat.subcategories
                .map((sub) => ({ sub, items: filterItems(sub.items, filter) }))
                .filter((entry) => entry.items.length > 0),
        [cat.subcategories, filter]
    );

    if (visibleSubs.length === 0) return null;

    const selectedCount = cat.subcategories.reduce(
        (n, s) => n + s.items.filter((it) => it.isSelected).length,
        0
    );

    const body = (
        <Box sx={{ display: 'grid', gap: density === 'compact' ? 0.75 : 1, minWidth: 0 }}>
            {visibleSubs.map(({ sub, items }) => (
                <SubcategoryBlock
                    key={sub.subcategoryId}
                    sub={sub}
                    items={items}
                    onToggle={onToggle}
                    onEdit={onEdit}
                    itemLayout={itemLayout}
                    density={density}
                />
            ))}
        </Box>
    );

    if (variant === 'section') {
        return (
            <Box
                sx={{
                    minWidth: 0,
                    pl: '4px',
                    py: 0.25,
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: 0.75,
                        mb: 0.5,
                    }}
                >
                    <Typography
                        component="h2"
                        sx={{
                            fontWeight: 800,
                            lineHeight: 1.2,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {cat.displayName}
                    </Typography>
                    {selectedCount > 0 ? (
                        <Typography
                            component="span"
                            data-small-text
                            sx={{
                                flexShrink: 0,
                                fontWeight: 700,
                                color: 'success.main',
                                bgcolor: (t) => alpha(t.palette.success.main, 0.12),
                                px: 0.6,
                                py: 0.15,
                                borderRadius: 1,
                            }}
                        >
                            {selectedCount}
                        </Typography>
                    ) : null}
                </Box>
                {body}
            </Box>
        );
    }

    return (
        <Box
            sx={{
                height: '100%',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 1.5,
                border: (t) => `1px solid ${t.palette.divider}`,
                bgcolor: 'background.paper',
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    px: 1,
                    py: 0.45,
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 0.75,
                    borderBottom: (t) => `1px solid ${t.palette.divider}`,
                    bgcolor: (t) =>
                        t.palette.mode === 'dark'
                            ? alpha(t.palette.primary.main, 0.08)
                            : alpha(t.palette.primary.main, 0.04),
                }}
            >
                <Typography
                    component="h2"
                    sx={{
                        fontWeight: 800,
                        lineHeight: 1.25,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {cat.displayName}
                </Typography>
                {selectedCount > 0 ? (
                    <Typography
                        component="span"
                        data-small-text
                        sx={{
                            flexShrink: 0,
                            fontWeight: 700,
                            color: 'success.main',
                        }}
                    >
                        {selectedCount}
                    </Typography>
                ) : null}
            </Box>
            <Box sx={{ p: 0.75, flex: 1, minWidth: 0 }}>{body}</Box>
        </Box>
    );
}

function SubcategoryBlock({
    sub,
    items,
    onToggle,
    onEdit,
    itemLayout,
    density,
}: {
    sub: SubcategoryWithItemsDto;
    items: SubcategoryWithItemsDto['items'];
    onToggle: (itemId: ItemId) => void;
    onEdit: (itemId: ItemId) => void;
    itemLayout: ShoppingItemLayout;
    density: Density;
}) {
    const columnsRef = useShoppingItemColumns(itemLayout, items);

    return (
        <Box sx={{ minWidth: 0 }}>
            <Typography
                sx={{
                    fontWeight: 700,
                    fontSize: density === 'compact' ? '0.68rem' : '0.72rem',
                    letterSpacing: 0.2,
                    textTransform: 'uppercase',
                    color: 'text.secondary',
                    mb: 0.35,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                }}
            >
                {sub.displayName}
            </Typography>
            <Box
                ref={columnsRef}
                sx={itemLayout === 'columns' ? { ...shoppingItemColumnsSx, gap: 0.4 } : {
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 0.4,
                    alignItems: 'flex-start',
                    maxWidth: '100%',
                }}
            >
                {items.map((it) => (
                    <ShoppingItemChip key={it.itemId} it={it} onToggle={onToggle} onEdit={onEdit} density={density} />
                ))}
            </Box>
        </Box>
    );
}
