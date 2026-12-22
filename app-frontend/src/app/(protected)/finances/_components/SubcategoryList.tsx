'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { List, Typography } from '@mui/material';
import SubcategoryListItem from './SubcategoryListItem';
import type { FinancialSubcategoryContextDto } from '@/lib/api/v1/finances/finances-types';

export default function SubcategoryList({
    items,
    onAddEntry,
    onEditEntry,
    onEdit,
    onDelete,
    onRowClick,
    emptyMessage = tr("No subcategories yet."),
}: {
    items: FinancialSubcategoryContextDto[];
    onAddEntry: (categoryId: string, subcategoryId: string) => void;
    onEditEntry: (entryId: string) => void;
    onEdit: (subcategoryId: string, categoryId: string) => void;
    onDelete: (subcategoryId: string, displayName: string) => void;
    onRowClick?: (sub: FinancialSubcategoryContextDto) => void;
    emptyMessage?: string;
}) {
    if (!items?.length) {
        return (
            <Typography
                variant="body2"
                sx={{
                    color: "text.secondary",
                    py: 1
                }}>
                {emptyMessage}
            </Typography>
        );
    }

    return (
        <List dense disablePadding>
            {items.map((s) => (
                <SubcategoryListItem
                    key={s.subcategoryId}
                    sub={s}
                    onAddEntry={onAddEntry}
                    onEditEntry={onEditEntry}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onRowClick={onRowClick ? () => onRowClick(s) : undefined}
                />
            ))}
        </List>
    );
}
