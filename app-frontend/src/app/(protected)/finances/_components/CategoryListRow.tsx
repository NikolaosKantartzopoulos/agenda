'use client';

import Link from 'next/link';
import { Box, Link as MuiLink } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { translate as tr } from '@/i18n/translate';
import ColorDot from './ColorDot';
import TxChip from './TxChip';
import FinancesRowActionsMenu from './FinancesRowActionsMenu';
import type { FinancialCategoryContextDto } from '@/lib/api/v1/finances/finances-types';

export default function CategoryListRow({
    category,
    subcategoryCount,
    entryCount,
    onOpen,
    onEdit,
    onDelete,
}: {
    category: FinancialCategoryContextDto;
    subcategoryCount: number;
    entryCount: number;
    onOpen: () => void;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const query = `?categoryId=${encodeURIComponent(category.categoryId)}`;
    return (
        <Box
            role="group"
            aria-label={`${tr('Edit')} · ${category.categoryDisplayName}`}
            tabIndex={0}
            onClick={(event) => {
                if (!(event.target as HTMLElement).closest('a, button, [role="menu"], [role="menuitem"]'))
                    onEdit();
            }}
            onKeyDown={(event) => {
                if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
                    event.preventDefault();
                    onEdit();
                }
            }}
            sx={{
                cursor: 'pointer',
                '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 },
                display: 'grid',
                gridTemplateColumns: {
                    xs: 'minmax(0, 1fr) 36px',
                    md: 'minmax(0, 1fr) 100px 130px 120px 36px',
                },
                gap: 1.5,
                alignItems: 'center',
                px: { xs: 2, sm: 2.5 },
                py: 1.75,
                borderTop: 1,
                borderColor: 'divider',
                '&:hover': { bgcolor: 'action.hover' },
            }}
        >
            <Box sx={{ minWidth: 0 }}>
                <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center' }}>
                    <ColorDot
                        color={category.effectiveHexColor ?? category.categoryHexColor ?? undefined}
                        size={10}
                        radius={3}
                    />
                    <MuiLink
                        component="button"
                        color="text.primary"
                        underline="hover"
                        onClick={onEdit}
                        sx={{
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            textAlign: 'left',
                            overflowWrap: 'anywhere',
                        }}
                    >
                        {category.categoryDisplayName}
                    </MuiLink>
                </Box>
                <Box sx={{ display: { xs: 'flex', md: 'none' }, gap: 1.5, mt: 1, ml: 2.5, flexWrap: 'wrap' }}>
                    <TxChip tx={category.categoryTransactionType} />
                    <MuiLink
                        component={Link}
                        href={`/finances/subcategories/all${query}`}
                        aria-label={`${tr('{0} subcategories', [subcategoryCount])} · ${category.categoryDisplayName}`}
                        sx={{ fontSize: '0.75rem' }}
                    >
                        {tr('{0} subcategories', [subcategoryCount])}
                    </MuiLink>
                    <MuiLink
                        component={Link}
                        href={`/finances/budget-entries/all${query}`}
                        aria-label={`${tr('{0} entries', [entryCount])} · ${category.categoryDisplayName}`}
                        sx={{ fontSize: '0.75rem' }}
                    >
                        {tr('{0} entries', [entryCount])}
                    </MuiLink>
                </Box>
            </Box>
            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <TxChip tx={category.categoryTransactionType} />
            </Box>
            <MuiLink
                component={Link}
                href={`/finances/subcategories/all${query}`}
                aria-label={`${tr('{0} subcategories', [subcategoryCount])} · ${category.categoryDisplayName}`}
                underline="hover"
                sx={{
                    display: { xs: 'none', md: 'block' },
                    fontSize: '0.875rem',
                    fontVariantNumeric: 'tabular-nums',
                }}
            >
                {subcategoryCount}
            </MuiLink>
            <MuiLink
                component={Link}
                href={`/finances/budget-entries/all${query}`}
                aria-label={`${tr('{0} entries', [entryCount])} · ${category.categoryDisplayName}`}
                underline="hover"
                sx={{
                    display: { xs: 'none', md: 'block' },
                    fontSize: '0.875rem',
                    fontVariantNumeric: 'tabular-nums',
                }}
            >
                {entryCount}
            </MuiLink>
            <FinancesRowActionsMenu
                label={`${tr('Actions')} · ${category.categoryDisplayName}`}
                actions={[
                    { key: 'open', label: tr('Open category'), icon: OpenInNewIcon, onClick: onOpen },
                    { key: 'edit', label: tr('Edit'), icon: EditIcon, onClick: onEdit },
                    {
                        key: 'delete',
                        label: tr('Delete'),
                        icon: DeleteOutlined,
                        onClick: onDelete,
                        destructive: true,
                    },
                ]}
            />
        </Box>
    );
}
