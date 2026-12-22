'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import ColorDot from '@/app/(protected)/finances/_components/ColorDot';
import TxChip from '@/app/(protected)/finances/_components/TxChip';

type Props = {
    name: string;
    colorHex: string | null;
    transactionType?: 'INCOME' | 'EXPENSE' | null;
    transactionLabel?: string | null;
    onDelete: () => void;
    onEdit: () => void;
    onAddSub: () => void;
};

export default function CategoryHeader({
    name,
    colorHex,
    transactionType,
    transactionLabel,
    onDelete,
    onEdit,
    onAddSub,
}: Props) {
    return (
        <Stack
            direction="row"
            spacing={1.5}
            sx={{
                alignItems: "flex-start",
                justifyContent: "space-between"
            }}>
            <Stack
                direction="row"
                spacing={1.25}
                useFlexGap
                sx={{
                    alignItems: "center",
                    flexWrap: "wrap",
                    flex: 1,
                    minWidth: 0
                }}>
                <ColorDot color={colorHex ?? undefined} size={14} radius={4} />
                <Typography
                    component="h1"
                    variant="body1"
                    sx={{
                        fontWeight: 700,
                        lineHeight: 1.2
                    }}>
                    {name}
                </Typography>
                {transactionType ? (
                    <TxChip tx={transactionType} txLabel={transactionLabel} short={false} />
                ) : null}
            </Stack>
            <Stack direction="row" spacing={0.25} sx={{
                flexShrink: 0
            }}>
                <Tooltip title={tr("Add subcategory")}>
                    <IconButton color="primary" size="small" onClick={onAddSub} aria-label={tr("Add subcategory")}>
                        <AddIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title={tr("Edit category")}>
                    <IconButton size="small" onClick={onEdit} aria-label={tr("Edit category")}>
                        <EditIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title={tr("Delete category")}>
                    <IconButton color="error" size="small" onClick={onDelete} aria-label={tr("Delete category")}>
                        <DeleteOutlined fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Stack>
        </Stack>
    );
}
