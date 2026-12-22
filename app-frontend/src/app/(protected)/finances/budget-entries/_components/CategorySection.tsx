'use client';

import { Box, Chip, Typography } from '@mui/material';
import { translate as tr } from '@/i18n/translate';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import FinancesRowActionsMenu from '../../_components/FinancesRowActionsMenu';
import ColorDot from '../../_components/ColorDot';
import TxChip from '../../_components/TxChip';
import type { CategoryGroup } from '../../_hooks/useBudgetEntriesController';

const columns = 'minmax(0, 1.5fr) minmax(100px, 1fr) 90px minmax(110px, 1fr) minmax(110px, 1fr) 36px';
const frequencyLabel = (frequency?: string | null) =>
    frequency === 'PER_YEAR'
        ? tr('Yearly')
        : frequency === 'ONE_OFF'
          ? tr('One-off')
          : frequency === 'ONGOING'
            ? tr('Ongoing')
            : '—';

export default function CategorySection({
    id,
    category,
    rows,
    money,
    onOpenCategory,
    onEditEntry,
    onAskDelete,
    deletingId,
}: CategoryGroup & {
    id: string;
    money: { format: (amount: number, currency?: string) => string };
    onOpenCategory: () => void;
    onEditEntry: (id: string) => void;
    onAskDelete: (id: string) => void;
    deletingId: string | null;
}) {
    const totals = new Map<string, { annual: number; monthly: number }>();
    for (const row of rows) {
        const total = totals.get(row.currencyCode) ?? { annual: 0, monthly: 0 };
        total.annual += row.annualSigned;
        total.monthly += row.monthlySigned;
        totals.set(row.currencyCode, total);
    }
    return (
        <Box
            component="section"
            id={id}
            sx={{
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
                overflow: 'hidden',
                bgcolor: 'background.paper',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.25,
                    px: { xs: 2, sm: 2.5 },
                    py: 1.5,
                    bgcolor: 'action.hover',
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
                            key: 'open',
                            label: tr('Open category'),
                            icon: OpenInNewIcon,
                            onClick: onOpenCategory,
                        },
                    ]}
                />
            </Box>
            <Box role="table" aria-label={category.categoryDisplayName}>
                <Box
                    role="row"
                    sx={{
                        display: { xs: 'none', md: 'grid' },
                        gridTemplateColumns: columns,
                        gap: 2,
                        px: 2.5,
                        py: 1.25,
                        color: 'text.secondary',
                        fontSize: '0.7rem',
                        borderTop: 1,
                        borderColor: 'divider',
                    }}
                >
                    {[
                        tr('Subcategory'),
                        tr('Assignee'),
                        tr('Frequency'),
                        tr('Annual'),
                        tr('Monthly'),
                        tr('Actions'),
                    ].map((label, index) => (
                        <Box
                            role="columnheader"
                            key={label}
                            sx={{
                                textAlign: index === 3 || index === 4 ? 'right' : 'left',
                                ...(index === 5 ? { fontSize: 0 } : {}),
                            }}
                        >
                            {label}
                        </Box>
                    ))}
                </Box>
                {rows.map((row) => (
                    <Box
                        role="row"
                        key={row.id}
                        tabIndex={0}
                        onClick={(event) => {
                            if (
                                !(event.target as HTMLElement).closest(
                                    'a, button, [role="menu"], [role="menuitem"]',
                                )
                            )
                                onEditEntry(row.id);
                        }}
                        onKeyDown={(event) => {
                            if (
                                event.target === event.currentTarget &&
                                (event.key === 'Enter' || event.key === ' ')
                            ) {
                                event.preventDefault();
                                onEditEntry(row.id);
                            }
                        }}
                        sx={{
                            cursor: 'pointer',
                            '&:focus-visible': {
                                outline: '2px solid',
                                outlineColor: 'primary.main',
                                outlineOffset: -2,
                            },
                            display: 'grid',
                            gridTemplateColumns: { xs: 'minmax(0, 1fr) auto 36px', md: columns },
                            gap: { xs: 1.25, md: 2 },
                            alignItems: 'center',
                            px: { xs: 2, sm: 2.5 },
                            py: 1.5,
                            borderTop: 1,
                            borderColor: 'divider',
                            '&:hover': { bgcolor: 'action.hover' },
                        }}
                    >
                        <Box role="cell" sx={{ minWidth: 0, gridColumn: { xs: '1 / 3', md: 'auto' } }}>
                            <Typography
                                component="button"
                                onClick={() => onEditEntry(row.id)}
                                sx={{
                                    background: 'none',
                                    border: 0,
                                    p: 0,
                                    color: 'text.primary',
                                    fontSize: '0.875rem',
                                    fontWeight: 600,
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    overflowWrap: 'anywhere',
                                    '&:hover': { textDecoration: 'underline' },
                                }}
                            >
                                {row.subName}
                            </Typography>
                        </Box>
                        <Box
                            role="cell"
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.75,
                                minWidth: 0,
                                gridRow: { xs: 2, md: 'auto' },
                            }}
                        >
                            <ColorDot color={row.userColor} size={7} radius={4} />
                            <Typography sx={{ fontSize: '0.8rem', overflowWrap: 'anywhere', minWidth: 0 }}>
                                {row.who}
                            </Typography>
                        </Box>
                        <Box role="cell" sx={{ gridRow: { xs: 2, md: 'auto' } }}>
                            <Chip
                                size="small"
                                label={frequencyLabel(row.frequency)}
                                sx={{ height: 22, fontSize: '0.65rem', bgcolor: 'action.hover' }}
                            />
                        </Box>
                        <Box role="cell" sx={{ textAlign: { md: 'right' }, gridRow: { xs: 3, md: 'auto' } }}>
                            <Typography
                                sx={{
                                    display: { md: 'none' },
                                    fontSize: '0.65rem',
                                    color: 'text.secondary',
                                    mb: 0.5,
                                }}
                            >
                                {tr('Annual')}
                            </Typography>
                            <Typography
                                sx={{
                                    fontSize: '0.875rem',
                                    fontWeight: 650,
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {money.format(row.annualSigned, row.currencyCode)}
                            </Typography>
                        </Box>
                        <Box role="cell" sx={{ textAlign: { md: 'right' }, gridRow: { xs: 3, md: 'auto' } }}>
                            <Typography
                                sx={{
                                    display: { md: 'none' },
                                    fontSize: '0.65rem',
                                    color: 'text.secondary',
                                    mb: 0.5,
                                }}
                            >
                                {tr('Monthly')}
                            </Typography>
                            <Typography
                                sx={{
                                    fontSize: '0.875rem',
                                    fontVariantNumeric: 'tabular-nums',
                                    whiteSpace: 'nowrap',
                                    color: 'text.secondary',
                                }}
                            >
                                {money.format(row.monthlySigned, row.currencyCode)}
                            </Typography>
                        </Box>
                        <Box
                            role="cell"
                            sx={{ gridColumn: { xs: 3, md: 'auto' }, gridRow: { xs: 1, md: 'auto' } }}
                        >
                            <FinancesRowActionsMenu
                                label={`${tr('Actions')} · ${row.subName} · ${row.who}`}
                                actions={[
                                    {
                                        key: 'edit',
                                        label: tr('Edit'),
                                        icon: EditIcon,
                                        onClick: () => onEditEntry(row.id),
                                    },
                                    {
                                        key: 'delete',
                                        label: tr('Delete'),
                                        icon: DeleteOutlined,
                                        onClick: () => onAskDelete(row.id),
                                        disabled: deletingId === row.id,
                                        destructive: true,
                                    },
                                ]}
                            />
                        </Box>
                    </Box>
                ))}
            </Box>
            {Array.from(totals, ([currency, total]) => (
                <Box
                    key={currency}
                    sx={{
                        display: 'flex',
                        gap: 2.5,
                        justifyContent: 'flex-end',
                        flexWrap: 'wrap',
                        px: 2.5,
                        py: 1.5,
                        borderTop: 1,
                        borderColor: 'divider',
                        bgcolor: 'action.hover',
                    }}
                >
                    <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mr: 'auto' }}>
                        {tr('Total')} · {tr(rows.length === 1 ? '{0} entry' : '{0} entries', [rows.length])}
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', fontVariantNumeric: 'tabular-nums' }}>
                        {tr('Annual')} <b>{money.format(total.annual, currency)}</b>
                    </Typography>
                    <Typography sx={{ fontSize: '0.75rem', fontVariantNumeric: 'tabular-nums' }}>
                        {tr('Monthly')} <b>{money.format(total.monthly, currency)}</b>
                    </Typography>
                </Box>
            ))}
        </Box>
    );
}
