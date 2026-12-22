'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ColorDot from './ColorDot';
import TxChip from './TxChip';
import SubcategoryList from './SubcategoryList';
import FinancesRowActionsMenu from './FinancesRowActionsMenu';
import type {
    FinancialCategoryContextDto,
    FinancialSubcategoryContextDto,
} from '@/lib/api/v1/finances/finances-types';

export default function CategoryCard({
    category,
    subcategories,
    onAddSub,
    onEditCategory,
    onDeleteCategory,
    onOpenCategory,
    onAddEntry,
    onEditEntry,
    onEditSub,
    onDeleteSub,
    onRowClick,
}: {
    category: FinancialCategoryContextDto;
    subcategories: FinancialSubcategoryContextDto[];
    onAddSub: (categoryId: string) => void;
    onEditCategory: (categoryId: string) => void;
    onDeleteCategory: (categoryId: string) => void;
    onOpenCategory: (categoryId: string) => void;
    onAddEntry: (categoryId: string, subcategoryId: string) => void;
    onEditEntry: (entryId: string) => void;
    onEditSub: (subcategoryId: string, categoryId: string) => void;
    onDeleteSub: (subcategoryId: string, displayName: string) => void;
    onRowClick?: (sub: FinancialSubcategoryContextDto) => void;
}) {
    const catId = category.categoryId;
    return (
        <Box component="section">
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    px: { xs: 2, sm: 2.5 },
                    py: 1.5,
                    bgcolor: 'action.hover',
                    borderBottom: 1,
                    borderColor: 'divider',
                }}
            >
                <ColorDot color={category.effectiveHexColor} size={10} radius={3} />
                <Typography component="h2" sx={{ fontSize: '0.8rem', fontWeight: 700, flex: 1 }}>
                    {category.categoryDisplayName}
                </Typography>
                <TxChip tx={category.categoryTransactionType} />
                <FinancesRowActionsMenu
                    label={`${tr('Actions')} · ${category.categoryDisplayName}`}
                    actions={[
                        {
                            key: 'add',
                            label: tr('Add subcategory'),
                            icon: AddIcon,
                            onClick: () => onAddSub(catId),
                        },
                        {
                            key: 'open',
                            label: tr('Open category'),
                            icon: OpenInNewIcon,
                            onClick: () => onOpenCategory(catId),
                        },
                        {
                            key: 'edit',
                            label: tr('Edit'),
                            icon: EditIcon,
                            onClick: () => onEditCategory(catId),
                        },
                        {
                            key: 'delete',
                            label: tr('Delete'),
                            icon: DeleteOutlined,
                            onClick: () => onDeleteCategory(catId),
                            destructive: true,
                        },
                    ]}
                />
            </Box>
            <Box sx={{ px: { xs: 1.5, sm: 2.5 }, py: 0.5 }}>
                <SubcategoryList
                    items={subcategories}
                    onAddEntry={onAddEntry}
                    onEditEntry={onEditEntry}
                    onEdit={onEditSub}
                    onDelete={onDeleteSub}
                    onRowClick={onRowClick}
                />
            </Box>
        </Box>
    );
}
