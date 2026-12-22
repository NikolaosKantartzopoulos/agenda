'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Typography } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import FinancesRowActionsMenu from '../../../_components/FinancesRowActionsMenu';
import ColorDot from '../../../_components/ColorDot';
import TxChip from '../../../_components/TxChip';
import type { YearlyBudgetComputedCategory } from '../_types/yearly-budget-year-types';

type FinancesLookup = {
    categoryById?: Record<string, { categoryHexColor?: string | null; effectiveHexColor?: string | null }>;
    subcategoryById?: Record<
        string,
        { subcategoryHexColor?: string | null; subcategoryEffectiveHexColor?: string | null }
    >;
    entryById: Record<string, { entryDisplayName?: string } | undefined>;
};

type Props = {
    cat: YearlyBudgetComputedCategory;
    lookup: FinancesLookup;
    formatMoney: (n: number) => string;
    onEditEntry: (entryId: string, label: string, amount: number, lineId: string) => void;
    onDeleteEntry: (entryId: string, lineId: string) => void;
};

export default function YearlyBudgetDesktopCategoryCard({
    cat,
    lookup,
    formatMoney,
    onEditEntry,
    onDeleteEntry,
}: Props) {
    const { categoryById, subcategoryById, entryById } = lookup;
    const catColor =
        categoryById?.[cat.id]?.categoryHexColor ?? categoryById?.[cat.id]?.effectiveHexColor ?? null;

    return (
        <Box
            component="section"
            id={`yearly-budget-cat-${cat.id}`}
            sx={{
                minWidth: 0,
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.paper',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    gap: 1.25,
                    alignItems: 'center',
                    p: 2,
                    minWidth: 0,
                    flexWrap: 'wrap',
                    bgcolor: 'action.hover',
                    borderRadius: '8px 8px 0 0',
                }}
            >
                <ColorDot color={catColor} size={10} />
                <Typography
                    component="h2"
                    sx={{
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        flex: 1,
                        minWidth: 0,
                        overflowWrap: 'anywhere',
                    }}
                >
                    {cat.name}
                </Typography>
                <TxChip tx={cat.tx} />
                <Typography
                    sx={{
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        fontVariantNumeric: 'tabular-nums',
                        overflowWrap: 'anywhere',
                    }}
                >
                    {formatMoney(cat.signed)}
                </Typography>
            </Box>
            {cat.subList.length === 0 && (
                <Typography sx={{ p: 2, color: 'text.secondary', fontSize: '0.875rem' }}>
                    {tr('No subcategories')}
                </Typography>
            )}
            {cat.subList.flatMap((sub) =>
                sub.entries.map((entry) => {
                    const label = entryById[entry.id]?.entryDisplayName ?? entry.name;
                    const edit = () => onEditEntry(entry.id, label, entry.amountPlanned, entry.lineId);
                    return (
                        <Box
                            key={entry.lineId || entry.id}
                            role="group"
                            aria-label={`${tr('Edit')} · ${sub.name} · ${label}`}
                            tabIndex={0}
                            onClick={(event) => {
                                if (
                                    !(event.target as HTMLElement).closest(
                                        'button, [role="menu"], [role="menuitem"]',
                                    )
                                )
                                    edit();
                            }}
                            onKeyDown={(event) => {
                                if (
                                    event.target === event.currentTarget &&
                                    (event.key === 'Enter' || event.key === ' ')
                                ) {
                                    event.preventDefault();
                                    edit();
                                }
                            }}
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'minmax(0, 1fr) minmax(0, auto) 32px',
                                gap: 1,
                                alignItems: 'center',
                                p: 2,
                                minWidth: 0,
                                borderTop: 1,
                                borderColor: 'divider',
                                cursor: 'pointer',
                                '&:hover': { bgcolor: 'action.hover' },
                                '&:focus-visible': {
                                    outline: '2px solid',
                                    outlineColor: 'primary.main',
                                    outlineOffset: -2,
                                },
                            }}
                        >
                            <Box sx={{ minWidth: 0 }}>
                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', minWidth: 0 }}>
                                    <ColorDot
                                        color={
                                            subcategoryById?.[sub.id]?.subcategoryEffectiveHexColor ??
                                            subcategoryById?.[sub.id]?.subcategoryHexColor
                                        }
                                        size={8}
                                    />
                                    <Typography
                                        sx={{
                                            fontSize: '0.875rem',
                                            fontWeight: 600,
                                            overflowWrap: 'anywhere',
                                            minWidth: 0,
                                        }}
                                    >
                                        {sub.name}
                                    </Typography>
                                </Box>
                                <Typography
                                    data-small-text
                                    sx={{
                                        color: 'text.secondary',
                                        mt: 0.5,
                                        ml: 2,
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {label}
                                </Typography>
                            </Box>
                            <Box sx={{ textAlign: 'right', minWidth: 0 }}>
                                <Typography data-small-text sx={{ color: 'text.secondary', mb: 0.25 }}>
                                    {tr('Planned')}
                                </Typography>
                                <Typography
                                    sx={{
                                        fontSize: '0.875rem',
                                        fontWeight: 600,
                                        fontVariantNumeric: 'tabular-nums',
                                        overflowWrap: 'anywhere',
                                    }}
                                >
                                    {formatMoney(entry.amountPlanned)}
                                </Typography>
                            </Box>
                            <FinancesRowActionsMenu
                                label={`${tr('Actions')} · ${sub.name} · ${label}`}
                                actions={[
                                    { key: 'edit', label: tr('Edit'), icon: EditIcon, onClick: edit },
                                    {
                                        key: 'delete',
                                        label: tr('Remove entry'),
                                        icon: DeleteOutlinedIcon,
                                        onClick: () => onDeleteEntry(entry.id, entry.lineId),
                                        destructive: true,
                                    },
                                ]}
                            />
                        </Box>
                    );
                }),
            )}
        </Box>
    );
}
