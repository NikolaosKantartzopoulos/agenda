'use client';

import { translate as tr } from '@/i18n/translate';
import {
    Box,
    Card,
    CardContent,
    Chip,
    IconButton,
    Stack,
    Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import YearlyBudgetColorSwatch from './YearlyBudgetColorSwatch';

type EntryLite = {
    id: string;
    lineId: string;
    label: string;
    amountPlanned: number;
};

type Props = {
    id: string;
    name: string;
    tx: 'INCOME' | 'EXPENSE';
    signedTotalLabel: string;
    color?: string | null;
    formatMoney: (n: number) => string;
    subRows: Array<{
        subName: string;
        subColor?: string | null;
        entries: EntryLite[];
    }>;
    onEditEntry: (entryId: string, lineId: string, label: string, amountPlanned: number) => void;
    onDeleteEntry: (entryId: string, lineId?: string) => void;
};

export default function MobileCategoryCard({
    id,
    name,
    tx,
    signedTotalLabel,
    subRows,
    onEditEntry,
    onDeleteEntry,
    color,
    formatMoney,
}: Props) {
    return (
        <Card
            id={`yearly-budget-cat-${id}`}
            variant="outlined"
            sx={{
                width: '100%',
                maxWidth: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
                overflow: 'hidden',
                borderRadius: 1.5,
                borderLeft: color ? `3px solid ${color}` : undefined,
            }}
        >
            <Stack
                direction="row"
                sx={{
                    alignItems: 'center',
                    gap: 0.75,
                    px: 1.25,
                    pt: 1,
                    pb: 0.75,
                    width: '100%',
                    minWidth: 0,
                }}
            >
                <YearlyBudgetColorSwatch color={color} />
                <Typography
                    variant="subtitle2"
                    noWrap
                    title={name}
                    sx={{ fontWeight: 700, fontSize: '0.8125rem', minWidth: 0, flex: '1 1 auto' }}
                >
                    {name}
                </Typography>
                <Chip
                    data-small-text
                    size="small"
                    label={tx === 'INCOME' ? 'IN' : 'OUT'}
                    color={tx === 'INCOME' ? 'success' : 'default'}
                    variant="filled"
                    sx={{ height: 20, flexShrink: 0, '& .MuiChip-label': { px: 0.6 } }}
                />
                <Typography
                    variant="body2"
                    noWrap
                    title={signedTotalLabel}
                    sx={{
                        fontWeight: 700,
                        flexShrink: 1,
                        minWidth: 0,
                        maxWidth: '40%',
                        textAlign: 'right',
                    }}
                >
                    {signedTotalLabel}
                </Typography>
            </Stack>

            <CardContent sx={{ pt: 0, px: 1, pb: 1, minWidth: 0, overflow: 'hidden', '&:last-child': { pb: 1 } }}>
                {subRows.length === 0 ? (
                    <Typography variant="caption" sx={{ opacity: 0.7, px: 0.5 }}>

                        {tr("No subcategories")}
                    </Typography>
                ) : (
                    <Stack spacing={1} sx={{ minWidth: 0 }}>
                        {subRows.map((s) => (
                            <Box key={s.subName} sx={{ minWidth: 0 }}>
                                <Stack
                                    direction="row"
                                    sx={{
                                        alignItems: 'center',
                                        gap: 0.75,
                                        mb: 0.5,
                                        px: 0.5,
                                        minWidth: 0,
                                    }}
                                >
                                    <YearlyBudgetColorSwatch color={s.subColor} />
                                    <Typography
                                        variant="caption"
                                        noWrap
                                        sx={{
                                            fontWeight: 600,
                                            fontSize: '0.7rem',
                                            opacity: 0.85,
                                            minWidth: 0,
                                        }}
                                    >
                                        {s.subName}
                                    </Typography>
                                </Stack>

                                <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                                    {s.entries.map((e) => {
                                        const edit = () => onEditEntry(e.id, e.lineId, e.label, e.amountPlanned);
                                        return (
                                            <Box
                                                key={e.id}
                                                sx={(t) => ({
                                                    display: 'grid',
                                                    gridTemplateColumns: 'minmax(0, 1fr) auto auto',
                                                    alignItems: 'center',
                                                    columnGap: 0.5,
                                                    width: '100%',
                                                    maxWidth: '100%',
                                                    minWidth: 0,
                                                    boxSizing: 'border-box',
                                                    px: 0.75,
                                                    py: 0.65,
                                                    borderRadius: 1,
                                                    bgcolor: alpha(t.palette.action.hover, 0.04),
                                                    border: '1px solid',
                                                    borderColor: 'divider',
                                                })}
                                            >
                                                <Typography
                                                    variant="body2"
                                                    noWrap
                                                    title={e.label}
                                                    sx={{
                                                        fontSize: '0.8125rem',
                                                        fontWeight: 600,
                                                        minWidth: 0,
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        cursor: 'pointer',
                                                        lineHeight: 1.25,
                                                    }}
                                                    onClick={edit}
                                                    role="button"
                                                    tabIndex={0}
                                                    onKeyDown={(ev) => {
                                                        if (ev.key === 'Enter' || ev.key === ' ') {
                                                            ev.preventDefault();
                                                            edit();
                                                        }
                                                    }}
                                                >
                                                    {e.label}
                                                </Typography>
                                                <Typography
                                                    variant="body2"
                                                    noWrap
                                                    title={formatMoney(e.amountPlanned)}
                                                    sx={{
                                                        fontWeight: 700,
                                                        fontSize: '0.75rem',
                                                        maxWidth: 88,
                                                        cursor: 'pointer',
                                                        pl: 0.5,
                                                    }}
                                                    onClick={edit}
                                                >
                                                    {formatMoney(e.amountPlanned)}
                                                </Typography>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => onDeleteEntry(e.id, e.lineId)}
                                                    sx={{ p: 0.35, flexShrink: 0 }}
                                                >
                                                    <DeleteOutlinedIcon sx={{ fontSize: 16 }} />
                                                </IconButton>
                                            </Box>
                                        );
                                    })}
                                </Stack>
                            </Box>
                        ))}
                    </Stack>
                )}
            </CardContent>
        </Card>
    );
}
