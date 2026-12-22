'use client';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box, Chip, Stack, Table, TableBody, TableCell, TableHead, TableRow
} from '@mui/material';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import TxListMobile from './TxListMobile';
import { SortDir, SortKey, TxListKind, TxRow } from './types';
import TxNoteMarkdown from './TxNoteMarkdown';
import TxRowActions from './TxRowActions';

type Props = {
    rows: TxRow[];
    kind: TxListKind | 'all';
    sortBy: SortKey;
    sortDir: SortDir;
    onToggleSort: (key2: SortKey) => void;
    onRowClick: (row2: TxRow) => void;
    onAskDelete: (id: string, event?: React.MouseEvent) => void;
    onDuplicate: (row: TxRow) => void;
    fmtDate: (value: string | Date | null | undefined) => string;
    moneyFmt: (num: number) => string;
    getCategoryName: (id?: string | null) => string;
    getSubcategoryName: (id?: string | null) => string;
    getEntryLabel: (row3: TxRow) => string;
    getEntryColor: (row4: TxRow) => string;
    colorForCategory: (id: string | null | undefined) => string;
    colorForSubcategory: (id: string | null | undefined) => string;
    getEffectiveType: (row5: TxRow) => 'INCOME' | 'EXPENSE' | undefined;
    forceMobile?: boolean;
    hideCategory?: boolean;
    hideSubcategory?: boolean;
    hideEntry?: boolean;
    hideType?: boolean;
};

const SortHeader: React.FC<{
    label: string; k: SortKey; align?: 'left' | 'right'; active: boolean; dir: SortDir; onClick: () => void;
}> = ({ label, k: _k, align = 'left', active, dir, onClick }) => (
    <TableCell
        align={align}
        onClick={onClick}
        sx={{ userSelect: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}
    >
        <Stack
            direction="row"
            sx={{
                gap: 0.5,
                alignItems: "center",
                justifyContent: align === 'right' ? 'flex-end' : 'flex-start'
            }}>
            <span>{label}</span>
            {active ? (dir === 'asc' ? <ArrowDropUpIcon fontSize="small" /> : <ArrowDropDownIcon fontSize="small" />) : null}
        </Stack>
    </TableCell>
);

export default function TxTable(props: Props) {
    const theme = useTheme();
    const isScreenMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const isMobile = props.forceMobile ?? isScreenMobile;

    return isMobile ? (
        <TxListMobile
            hideCategory={props.hideCategory}
            hideSubcategory={props.hideSubcategory}
            hideEntry={props.hideEntry}
            rows={props.rows}
            kind={props.kind}
            onRowClick={props.onRowClick}
            onAskDelete={props.onAskDelete}
            onDuplicate={props.onDuplicate}
            openActionsOnRowClick={false}
            fmtDate={props.fmtDate}
            getCategoryName={props.getCategoryName}
            getSubcategoryName={props.getSubcategoryName}
            getEntryLabel={props.getEntryLabel}
            getEntryColor={props.getEntryColor}
            colorForCategory={props.colorForCategory}
            colorForSubcategory={props.colorForSubcategory}
        />
    ) : (
        <TxTableDesktop {...props} />
    );
}

/* Desktop table split out to avoid recursion */

function TxTableDesktop({
                            hideCategory, hideSubcategory, hideEntry, hideType,
                            rows, kind, sortBy, sortDir, onToggleSort, onRowClick, onAskDelete, onDuplicate,
                            fmtDate, moneyFmt, getCategoryName, getSubcategoryName,
                            getEntryLabel, getEntryColor, colorForCategory, colorForSubcategory, getEffectiveType,
                        }: Props) {
    const formattedAmounts = rows.map((row) => moneyFmt(row.amount ?? 0));
    const amountCharacters = formattedAmounts.reduce((longest, amount) => Math.max(longest, amount.length), 6);
    const amountColumnWidth = `calc(${amountCharacters}ch + 16px)`;
    const detailColumnWidth = 144;
    const detailColumnCount = Number(!hideCategory) + Number(!hideSubcategory) + Number(!hideEntry);
    const otherColumnsWidth = 200 + detailColumnCount * detailColumnWidth + 112 + (hideType ? 0 : 112) + 44;

    return (
        <Box data-table-scroll sx={{ width: '100%', minWidth: 0, overflowX: 'auto' }}>
            <Table
                size="small"
                stickyHeader
                sx={{
                    tableLayout: 'fixed',
                    width: '100%',
                    minWidth: `calc(${amountColumnWidth} + ${otherColumnsWidth}px)`,
                    '& .MuiTableCell-root': { px: 1.5, py: 1, verticalAlign: 'middle' },
                    '& .MuiTableCell-root:first-child': { px: '8px' },
                    '& .MuiTableHead-root .MuiTableCell-root': { fontWeight: 600, color: 'text.secondary' },
                    '& .MuiTableCell-root:last-child': { px: 0.5, textAlign: 'center' },
                }}
            >
                <colgroup>
                    <col style={{ width: amountColumnWidth }} />
                    <col />
                    {!hideCategory && <col style={{ width: detailColumnWidth }} />}
                    {!hideSubcategory && <col style={{ width: detailColumnWidth }} />}
                    {!hideEntry && <col style={{ width: detailColumnWidth }} />}
                    <col style={{ width: 112 }} />
                    {!hideType && <col style={{ width: 112 }} />}
                    <col style={{ width: 44 }} />
                </colgroup>
                <TableHead>
                    <TableRow>
                        <SortHeader
                            label="€"
                            k="amount"
                            align="right"
                            active={sortBy === 'amount'}
                            dir={sortDir}
                            onClick={() => onToggleSort('amount')}
                        />
                        <SortHeader label={tr("Note")} k="note"
                                    active={sortBy === 'note'} dir={sortDir} onClick={() => onToggleSort('note')} />
                        {!hideCategory && (
                            <SortHeader label={tr("Category")} k="category"
                                        active={sortBy === 'category'} dir={sortDir} onClick={() => onToggleSort('category')} />
                        )}
                        {!hideSubcategory && (
                            <SortHeader label={tr("Subcategory")} k="subcategory"
                                        active={sortBy === 'subcategory'} dir={sortDir} onClick={() => onToggleSort('subcategory')} />
                        )}
                        {!hideEntry && (
                            <SortHeader label={tr("Entry / User")} k="user"
                                        active={sortBy === 'user'} dir={sortDir} onClick={() => onToggleSort('user')} />
                        )}
                        <SortHeader label={tr("Date")} k="date"
                                    active={sortBy === 'date'} dir={sortDir} onClick={() => onToggleSort('date')} />
                        {!hideType && (
                            <SortHeader label={tr("Type")} k="type"
                                        active={sortBy === 'type'} dir={sortDir} onClick={() => onToggleSort('type')} />
                        )}
                        <TableCell />
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((r, index) => {
                        const catName = getCategoryName(r.categoryId);
                        const subName = getSubcategoryName(r.subcategoryId);
                        const effType = getEffectiveType(r);
                        const entryLabel = getEntryLabel(r);
                        const entryColor = getEntryColor(r);

                        return (
                            <TableRow key={r.id} hover onClick={() => onRowClick(r)} sx={{ cursor: 'pointer' }}>
                                <TableCell align="right" sx={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                                    {formattedAmounts[index]}
                                </TableCell>
                                <TableCell sx={{ overflow: 'hidden' }}>
                                    <TxNoteMarkdown note={r.note} empty="-" lineClamp={1} color="text.primary" />
                                </TableCell>
                                {!hideCategory && (
                                    <TableCell>
                                        <Stack
                                            direction="row"
                                            sx={{
                                                gap: 1,
                                                minWidth: 0,
                                                alignItems: "center",
                                                '& > span': {
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                },
                                            }}>
                                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: colorForCategory(r.categoryId ?? null) }} />
                                            <span title={catName || '—'}>{catName || '—'}</span>
                                        </Stack>
                                    </TableCell>
                                )}
                                {!hideSubcategory && (
                                    <TableCell>
                                        <Stack
                                            direction="row"
                                            sx={{
                                                gap: 1,
                                                minWidth: 0,
                                                alignItems: "center",
                                                '& > span': {
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                },
                                            }}>
                                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: colorForSubcategory(r.subcategoryId ?? null) }} />
                                            <span title={subName || '—'}>{subName || '—'}</span>
                                        </Stack>
                                    </TableCell>
                                )}
                                {!hideEntry && (
                                    <TableCell>
                                        <Stack
                                            direction="row"
                                            sx={{
                                                gap: 1,
                                                minWidth: 0,
                                                alignItems: "center",
                                                '& > span': {
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                },
                                            }}>
                                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: entryColor }} />
                                            <span title={entryLabel}>{entryLabel}</span>
                                        </Stack>
                                    </TableCell>
                                )}
                                <TableCell sx={{ whiteSpace: 'nowrap' }}>{fmtDate(r.transactionDate)}</TableCell>
                                {!hideType && (
                                    <TableCell>
                                        {effType ? (
                                            <Chip
                                                label={effType === 'INCOME' ? tr("Income") : tr("Expense")}
                                                size="small"
                                                color={effType === 'INCOME' ? 'success' : 'default'}
                                                variant="outlined"
                                            />
                                        ) : '—'}
                                    </TableCell>
                                )}
                                <TableCell onClick={(e) => e.stopPropagation()} sx={{ whiteSpace: 'nowrap' }}>
                                    <TxRowActions
                                        row={r}
                                        kind={kind}
                                        onDuplicate={() => onDuplicate(r)}
                                        onDelete={() => onAskDelete(r.id)}
                                    />
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </Box>
    );
}
