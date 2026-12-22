'use client';

import { translate as tr } from '@/i18n/translate';
import {
    Box,
    Card,
    CardContent,
    CardHeader,
    Chip,
    Divider,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import CategoryHeader from './CategoryHeader';
import YearlyBudgetColorSwatch from '@/app/(protected)/finances/yearly-budget/[year]/_components/YearlyBudgetColorSwatch';
import type { GroupedCategory, EditableEntry } from '../_types/finalize-types';
import { formatMoney, shortId } from '../_utils/finalizeHelpers';

type EntryLookup = Record<string, {
    budgetEntryTiedUserUsername?: string | null;
} | undefined>;

type Props = {
    sortedCats: Array<[string, GroupedCategory]>;
    catTotals: Record<string, number>;
    subTotals: Record<string, number>;
    entryById: EntryLookup;
    memberByUsername: Record<string, { displayName: string; color?: string | null }>;
    onChangeAmount: (entryId: string, value: string) => void;
};

export default function FinalizeCategoryCards({
    sortedCats,
    catTotals,
    subTotals,
    entryById,
    memberByUsername,
    onChangeAmount,
}: Props) {
    return (
        <>
            {sortedCats.map(([catId, catBucket]) => {
                const catSigned = catTotals[catId] || 0;
                const subList = Object.entries(catBucket.subcats).sort(([, a], [, b]) =>
                    new Intl.Collator(undefined).compare(a.subName, b.subName)
                );

                return (
                    <Card key={catId} variant="outlined">
                        <CardHeader
                            title={
                                <CategoryHeader
                                    name={catBucket.categoryName}
                                    tx={catBucket.transactionType ?? 'EXPENSE'}
                                    total={catSigned}
                                    hexColor={catBucket.hexColor ?? undefined}
                                />
                            }
                        />
                        <CardContent sx={{ pt: 0.5 }}>
                            <Stack divider={<Divider flexItem />} spacing={1}>
                                {subList.map(([subId, subBucket]) => (
                                    <SubcategoryBlock
                                        key={subId}
                                        subSigned={subTotals[subId] || 0}
                                        subName={subBucket.subName}
                                        items={subBucket.items}
                                        entryById={entryById}
                                        memberByUsername={memberByUsername}
                                        onChangeAmount={onChangeAmount}
                                    />
                                ))}
                            </Stack>
                        </CardContent>
                    </Card>
                );
            })}
        </>
    );
}

function SubcategoryBlock({
    subSigned,
    subName,
    items,
    entryById,
    memberByUsername,
    onChangeAmount,
}: {
    subSigned: number;
    subName: string;
    items: EditableEntry[];
    entryById: EntryLookup;
    memberByUsername: Record<string, { displayName: string; color?: string | null }>;
    onChangeAmount: (entryId: string, value: string) => void;
}) {
    return (
        <Box sx={{ py: 1 }}>
            <Stack
                direction="row"
                sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 0.5
                }}>
                <Typography variant="subtitle2">{subName}</Typography>
                <Stack direction="row" spacing={1} sx={{
                    alignItems: "center"
                }}>
                    <Typography variant="caption" sx={{ opacity: 0.75 }}>{tr("Subcategory total:")}</Typography>
                    <Chip size="small" variant="outlined" label={formatMoney(subSigned)} />
                </Stack>
            </Stack>
            <Box component="div" data-table-scroll sx={{ width: '100%', overflowX: 'auto' }}>
                <Box
                    component="table"
                    sx={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        '& th, & td': {
                            py: 0.75, px: 1, borderBottom: '1px dashed', borderColor: 'divider',
                        },
                        '& th': {
                            fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.3, color: 'text.secondary',
                        },
                        '& tr:last-child td': { borderBottom: 'none' },
                    }}
                >
                    <thead>
                        <tr>
                            <th align="left">{tr("Entry")}</th>
                            <th align="right" style={{ width: 220 }}>{tr("Amount")}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => {
                            const ctx = entryById[item.entryId];
                            const uname = ctx?.budgetEntryTiedUserUsername ?? null;
                            const info = uname ? memberByUsername[uname] : null;
                            const label = info?.displayName ?? (uname ?? tr("Common"));

                            return (
                                <tr key={item.entryId}>
                                    <td>
                                        <Stack
                                            direction="row"
                                            sx={{
                                                alignItems: "center",
                                                gap: 1
                                            }}>
                                            <YearlyBudgetColorSwatch color={info?.color} />
                                            <Typography variant="body2" title={label}>{label}</Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.65 }}>
                                                &nbsp;• #{shortId(item.entryId)}
                                            </Typography>
                                        </Stack>
                                    </td>
                                    <td align="right">
                                        <TextField
                                            size="small"
                                            type="number"
                                            value={Number.isFinite(item.amount) ? item.amount : 0}
                                            onChange={(e) => onChangeAmount(item.entryId, e.target.value)}
                                            sx={{ width: 180 }}
                                            slotProps={{
                                                htmlInput: { step: '0.01', min: 0 }
                                            }}
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </Box>
            </Box>
        </Box>
    );
}
