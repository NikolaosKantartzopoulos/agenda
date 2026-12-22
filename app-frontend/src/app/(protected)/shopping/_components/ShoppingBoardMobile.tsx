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
> & { itemLayout: ShoppingItemLayout };

export default function ShoppingBoardMobile({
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
}: Props) {
    const visibleCategories = tree.filter((cat) => categoryHasVisibleItems(cat, filter));

    return (
        <Box sx={{ position: 'relative', width: '100%', pb: 7 }}>
            {flatMode || isSearching ? (
                <ShoppingFlatItems
                    rows={flatForView}
                    onToggle={onToggle}
                    onEdit={onEdit}
                    itemLayout={itemLayout}
                    title={isSearching ? undefined : tr("A–Z")}
                    density="comfortable"
                    columns={{
                        xs: 'repeat(2, minmax(0, 1fr))',
                        sm: 'repeat(3, minmax(0, 1fr))',
                    }}
                />
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    {visibleCategories.map((cat, index) => (
                        <Box key={cat.categoryId}>
                            {index > 0 && (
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
                                density="comfortable"
                                variant="section"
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

            <Tooltip title={flatMode ? tr("Categories") : tr("A–Z list")}>
                <Fab
                    size="small"
                    color={flatMode ? 'default' : 'primary'}
                    onClick={() => setFlatMode((v) => !v)}
                    sx={{
                        position: 'fixed',
                        bottom: 16,
                        right: 16,
                        zIndex: (t) => t.zIndex.fab,
                    }}
                    aria-label={tr("toggle flat view")}
                >
                    {flatMode ? <ViewModuleIcon fontSize="small" /> : <SortByAlphaIcon fontSize="small" />}
                </Fab>
            </Tooltip>
        </Box>
    );
}
