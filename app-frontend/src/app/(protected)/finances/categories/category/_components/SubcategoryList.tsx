'use client';

import * as React from 'react';
import { Box, Stack, Typography, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';

import type { FinancialSubcategoryContextDto } from '@/lib/api/v1/finances/finances-types';
import SubcategoryList from '@/app/(protected)/finances/_components/SubcategoryList';
import FinancesResponsiveAction from '@/app/(protected)/finances/_components/FinancesResponsiveAction';
import { financesPageCopy } from '@/app/(protected)/finances/_utils/financesUiLabels';

type Props = {
    items: FinancialSubcategoryContextDto[];
    onAddSub: () => void;
    onEditSub: (subcategoryId: string) => void;
    onDeleteSub: (subcategoryId: string) => void;
    onAddBudgetEntry: (subcategoryId: string) => void;
    onEditBudgetEntry: (entryId: string) => void;
};

export default function CategorySubcategoryList({
    items,
    onAddSub,
    onEditSub,
    onDeleteSub,
    onAddBudgetEntry,
    onEditBudgetEntry,
}: Props) {
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

    return (
        <>
            <Stack
                direction="row"
                sx={{
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 1,
                    mb: 1.5
                }}>
                <Box>
                    <Typography variant="subtitle2" sx={{
                        fontWeight: 600
                    }}>
                        {financesPageCopy.categoryDetail.subcategoriesTitle}
                    </Typography>
                    <Typography variant="caption" sx={{
                        color: "text.secondary"
                    }}>
                        {financesPageCopy.categoryDetail.subcategoriesHint}
                    </Typography>
                </Box>
                {/*<FinancesResponsiveAction*/}
                {/*    label={isDesktop ? 'Add subcategory' : 'Add sub'}*/}
                {/*    icon={AddIcon}*/}
                {/*    onClick={() => onAddSub()}*/}
                {/*    color="primary"*/}
                {/*/>*/}
            </Stack>
            <SubcategoryList
                items={items}
                emptyMessage={financesPageCopy.categoryDetail.emptySubs}
                onRowClick={(s) => onEditSub(s.subcategoryId)}
                onAddEntry={(_, subId) => onAddBudgetEntry(subId)}
                onEditEntry={onEditBudgetEntry}
                onEdit={(subId, _catId) => onEditSub(subId)}
                onDelete={(subId, _name) => onDeleteSub(subId)}
            />
        </>
    );
}
