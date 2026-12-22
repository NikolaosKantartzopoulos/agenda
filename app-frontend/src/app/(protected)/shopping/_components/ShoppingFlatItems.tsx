'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Typography } from '@mui/material';
import {
    shoppingItemColumnsSx,
    useShoppingItemColumns,
    type ShoppingItemLayout,
} from '../_hooks/useShoppingItemColumns';
import type { ItemId } from '../_types/shopping-types';
import type { FlatRow } from '../_utils/shoppingTreeHelpers';
import { ShoppingItemChip } from './ShoppingItemChip';

type ShoppingFlatItemsProps = {
    rows: FlatRow[];
    onToggle: (itemId: ItemId) => void;
    onEdit: (itemId: ItemId) => void;
    itemLayout: ShoppingItemLayout;
    title?: string;
    density?: 'compact' | 'comfortable';
    columns?: { xs?: string; sm?: string; md?: string; lg?: string };
};

export function ShoppingFlatItems({
    rows,
    onToggle,
    onEdit,
    itemLayout,
    title,
    density = 'compact',
    columns = {
        xs: 'repeat(2, minmax(0, 1fr))',
        sm: 'repeat(3, minmax(0, 1fr))',
        md: 'repeat(4, minmax(0, 1fr))',
        lg: 'repeat(5, minmax(0, 1fr))',
    },
}: ShoppingFlatItemsProps) {
    const columnsRef = useShoppingItemColumns(itemLayout, rows);
    const items = rows.length === 0 ? (
        <Typography variant="body2" sx={{ opacity: 0.7, px: 0.5, py: 1 }}>
            {tr("No items to show.")}
        </Typography>
    ) : (
        <Box
            ref={columnsRef}
            data-shopping-search-results={title === undefined ? '' : undefined}
            sx={itemLayout === 'columns'
                ? { ...shoppingItemColumnsSx, gap: 0.5 }
                : { display: 'grid', gap: 0.5, gridTemplateColumns: columns }}
        >
            {rows.map((row) => (
                <ShoppingItemChip
                    key={row.itemId}
                    density={density}
                    onToggle={onToggle}
                    onEdit={onEdit}
                    it={row}
                />
            ))}
        </Box>
    );

    if (title === undefined) return items;

    return (
        <Box
            sx={{
                border: (t) => `1px solid ${t.palette.divider}`,
                borderRadius: 1.5,
                bgcolor: (t) => (t.palette.mode === 'dark' ? 'action.hover' : 'background.paper'),
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    px: 1,
                    py: 0.5,
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 1,
                    borderBottom: (t) => `1px solid ${t.palette.divider}`,
                    bgcolor: (t) => (t.palette.mode === 'dark' ? 'transparent' : 'grey.50'),
                }}
            >
                <Typography variant="subtitle2" sx={{ fontWeight: 800, fontSize: '0.8rem' }}>
                    {title}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.7, fontWeight: 600 }}>
                    {rows.length}
                </Typography>
            </Box>

            <Box sx={{ p: 0.75 }}>{items}</Box>
        </Box>
    );
}
