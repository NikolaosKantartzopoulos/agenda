'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Fab, Tooltip, Typography } from '@mui/material';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import SortByAlphaIcon from '@mui/icons-material/SortByAlpha';
import type { ShoppingItemLayout } from '../_hooks/useShoppingItemColumns';
import type { UseShoppingMainPageResult } from '../_hooks/useShoppingMainPage';
import { categoryHasVisibleItems } from '../_utils/shoppingTreeHelpers';
import { ShoppingCategoryCard } from './ShoppingCategoryCard';
import { ShoppingCategoryDivider } from './ShoppingCategoryDivider';
import { ShoppingFlatItems } from './ShoppingFlatItems';

type Props = Pick<
    UseShoppingMainPageResult,
    | 'tree'
    | 'loading'
    | 'filter'
    | 'flatMode'
    | 'setFlatMode'
    | 'onToggle'
    | 'onEdit'
    | 'flatForView'
    | 'isSearching'
> & { itemLayout: ShoppingItemLayout; categoryColumns: boolean };

export default function ShoppingBoardDesktop({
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
    categoryColumns,
}: Props) {
    const visibleCategories = tree.filter((cat) => categoryHasVisibleItems(cat, filter));
    const showFlat = flatMode || isSearching;

    return (
        <Box sx={{ position: 'relative', width: '100%' }}>
            {showFlat ? (
                <ShoppingFlatItems
                    rows={flatForView}
                    onToggle={onToggle}
                    onEdit={onEdit}
                    itemLayout={itemLayout}
                    title={isSearching ? undefined : tr("All items A–Z")}
                    density="compact"
                    columns={{
                        xs: 'repeat(3, minmax(0, 1fr))',
                        md: 'repeat(4, minmax(0, 1fr))',
                        lg: 'repeat(6, minmax(0, 1fr))',
                    }}
                />
            ) : (
                <Box sx={categoryColumns ? {
                    display: 'grid',
                    gap: 1.5,
                    // Keep room for each card's item columns and cap the grid at two cards across.
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, max(28rem, 45%)), 1fr))',
                } : { display: 'flex', flexDirection: 'column' }}>
                    {visibleCategories.map((cat, index) => (
                        <Box key={cat.categoryId}>
                            {!categoryColumns && index > 0 && (
                                <ShoppingCategoryDivider
                                    index={index - 1}
                                    total={visibleCategories.length - 1}
                                />
                            )}
                            <ShoppingCategoryCard
                                cat={cat}
                                filter={filter}
                                onToggle={onToggle}
                                onEdit={onEdit}
                                itemLayout={itemLayout}
                                density="compact"
                                variant={categoryColumns ? 'card' : 'section'}
                            />
                        </Box>
                    ))}
                    {!loading && tree.length === 0 && (
                        <Typography variant="body2" sx={{ opacity: 0.75 }}>

                            {tr("Nothing here yet. Create a category, subcategory, and items to get started.")}
                        </Typography>
                    )}
                </Box>
            )}

            <Tooltip title={flatMode ? tr("Back to categories") : tr("Flat A–Z view")}>
                <Fab
                    size="medium"
                    color={flatMode ? 'default' : 'primary'}
                    onClick={() => setFlatMode((v) => !v)}
                    sx={{ position: 'fixed', bottom: 20, right: 20 }}
                    aria-label={tr("toggle flat view")}
                >
                    {flatMode ? <ViewModuleIcon /> : <SortByAlphaIcon />}
                </Fab>
            </Tooltip>
        </Box>
    );
}
