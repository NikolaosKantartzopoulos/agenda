'use client';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    List,
    ListItem,
    Stack,
    Typography,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import CloseIcon from '@mui/icons-material/Close';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';
import { TxListKind, TxRow } from './types';
import TxNoteMarkdown from './TxNoteMarkdown';
import TxRowActions from './TxRowActions';

function formatMobileAmount(amount: number | null | undefined, showDecimals: boolean): string {
    const n = amount ?? 0;
    if (!showDecimals) return `€${Math.round(n)}`;
    return `€${n.toFixed(2)}`;
}

type Props = {
    rows: TxRow[];
    kind: TxListKind | 'all';
    hideCategory?: boolean;
    hideSubcategory?: boolean;
    hideEntry?: boolean;

    // actions
    onRowClick: (row2: TxRow) => void;
    onAskDelete: (id: string, event?: React.MouseEvent) => void;
    onDuplicate: (row: TxRow) => void;
    openActionsOnRowClick?: boolean;

    // display helpers
    fmtDate: (value2: string | Date | null | undefined) => string;
    getCategoryName: (id?: string | null) => string;
    getSubcategoryName: (id?: string | null) => string;

    // entry label/color (budget entry owner)
    getEntryLabel: (row3: TxRow) => string;
    getEntryColor: (row4: TxRow) => string;

    // colors
    colorForCategory: (id: string | null | undefined) => string;
    colorForSubcategory: (id: string | null | undefined) => string;
};

const Dot: React.FC<{ color: string }> = ({ color }) => (
    <Box
        component="span"
        sx={{
            display: 'inline-block',
            width: 8,
            height: 8,
            borderRadius: '50%',
            bgcolor: color || 'divider',
            mr: 0.5,
            flex: '0 0 auto',
            mb: '2px',
        }}
    />
);

export default function TxListMobile({
    rows,
    kind,
    hideCategory = false,
    hideSubcategory = false,
    hideEntry = false,
    onRowClick,
    onAskDelete,
    onDuplicate,
    openActionsOnRowClick = true,
    fmtDate,
    getCategoryName,
    getSubcategoryName,
    getEntryLabel,
    getEntryColor,
    colorForCategory,
    colorForSubcategory,
}: Props) {
    const [showDecimals] = useStoredBooleanPreference(
        PREF_KEYS.financesTransactionsShowMobileDecimals,
        true,
    );
    const [open, setOpen] = React.useState(false);
    const [active, setActive] = React.useState<TxRow | null>(null);

    const openModal = React.useCallback((r: TxRow) => {
        setActive(r);
        setOpen(true);
    }, []);

    const closeModal = () => {
        setOpen(false);
        setActive(null);
    };

    const handleListItemClick = React.useCallback(
        (r: TxRow) => {
            if (openActionsOnRowClick) {
                openModal(r);
                return;
            }

            onRowClick(r);
        },
        [onRowClick, openActionsOnRowClick, openModal],
    );

    // Memoize list items so opening the modal does not re-render the whole list
    const listItems = React.useMemo(() => {
        return rows.map((r, idx) => {
            const catName = getCategoryName(r.categoryId) || '—';
            const subName = getSubcategoryName(r.subcategoryId) || '—';
            const entryLabel = getEntryLabel(r);
            const catColor = colorForCategory(r.categoryId ?? null);
            const subColor = colorForSubcategory(r.subcategoryId ?? null);
            const entryColor = getEntryColor(r);
            const amountLabel = formatMobileAmount(r.amount, showDecimals);

            return (
                <React.Fragment key={r.id}>
                    <ListItem
                        disableGutters
                        onClick={() => handleListItemClick(r)}
                        sx={{
                            pl: '10px',
                            pr: '2px',
                            py: 0.25,
                            cursor: 'pointer',
                            alignItems: 'flex-start',
                            '&:active': { opacity: 0.85 },
                        }}
                    >
                        <Stack spacing={0.25} sx={{ width: '100%' }}>
                            {/* Row 1: amount (left) • date (center) • actions (right) */}
                            <Stack
                                direction="row"
                                sx={{
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    width: '100%',
                                }}
                            >
                                <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center', minWidth: 48 }}>
                                    <Typography
                                        variant="body1"
                                        sx={{
                                            fontWeight: 800,
                                            textAlign: 'left',
                                        }}
                                    >
                                        {amountLabel}
                                    </Typography>
                                </Stack>

                                <Typography
                                    variant="caption"
                                    sx={{
                                        opacity: 0.75,
                                        whiteSpace: 'nowrap',
                                        textAlign: 'center',
                                        flex: 1,
                                    }}
                                >
                                    {fmtDate(r.transactionDate)}
                                </Typography>

                                <TxRowActions
                                    row={r}
                                    kind={kind}
                                    onDuplicate={() => onDuplicate(r)}
                                    onDelete={() => onAskDelete(r.id)}
                                />
                            </Stack>

                            {/* Row 2: cat • sub • entry (evenly spaced) */}
                            {(!hideCategory || !hideSubcategory || !hideEntry) && (
                                <Stack
                                    direction="row"
                                    sx={{
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        width: '100%',
                                        gap: 0.5,
                                        overflow: 'hidden',
                                    }}
                                >
                                    {/* Category */}
                                    {!hideCategory && (
                                        <Stack
                                            direction="row"
                                            sx={{
                                                alignItems: 'center',
                                                minWidth: 0,
                                                flex: 1,
                                                overflow: 'hidden',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <Dot color={catColor} />
                                            <Typography
                                                variant="caption"
                                                noWrap
                                                title={catName}
                                                sx={{
                                                    opacity: 0.9,
                                                    flexShrink: 1,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                }}
                                            >
                                                {catName}
                                            </Typography>
                                        </Stack>
                                    )}

                                    {/* Subcategory */}
                                    {!hideSubcategory && (
                                        <Stack
                                            direction="row"
                                            sx={{
                                                alignItems: 'center',
                                                minWidth: 0,
                                                flex: 1,
                                                overflow: 'hidden',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <Dot color={subColor} />
                                            <Typography
                                                variant="caption"
                                                noWrap
                                                title={subName}
                                                sx={{
                                                    opacity: 0.9,
                                                    flexShrink: 1,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                }}
                                            >
                                                {subName}
                                            </Typography>
                                        </Stack>
                                    )}

                                    {/* Entry */}
                                    {!hideEntry && (
                                        <Stack
                                            direction="row"
                                            sx={{
                                                alignItems: 'center',
                                                minWidth: 0,
                                                flex: 1,
                                                overflow: 'hidden',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <Dot color={entryColor} />
                                            <Typography
                                                variant="caption"
                                                noWrap
                                                title={entryLabel}
                                                sx={{
                                                    opacity: 0.9,
                                                    flexShrink: 1,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                }}
                                            >
                                                {entryLabel}
                                            </Typography>
                                        </Stack>
                                    )}
                                </Stack>
                            )}

                            {/* Row 3: note (up to 2 lines) */}
                            <Box sx={{ opacity: 0.9, pr: 1 }}>
                                <TxNoteMarkdown note={r.note} lineClamp={4} color="text.primary" />
                            </Box>
                        </Stack>
                    </ListItem>
                    {idx < rows.length - 1 && <Divider component="li" />}
                </React.Fragment>
            );
        });
    }, [
        rows,
        kind,
        getCategoryName,
        getSubcategoryName,
        getEntryLabel,
        getEntryColor,
        colorForCategory,
        colorForSubcategory,
        fmtDate,
        onAskDelete,
        onDuplicate,
        handleListItemClick,
        showDecimals,
        hideCategory,
        hideSubcategory,
        hideEntry,
    ]);

    return (
        <>
            <Box>
                <List disablePadding>{listItems}</List>
            </Box>
            {/* Detail modal */}
            <Dialog
                open={open}
                onClose={closeModal}
                fullWidth
                maxWidth="sm"
                slotProps={{
                    paper: { sx: { borderRadius: 2 } },
                }}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography
                        component="span"
                        variant="body1"
                        sx={{
                            fontWeight: 800,
                            flex: 1,
                        }}
                    >

                        {tr("Transaction")}
                    </Typography>
                    <IconButton onClick={closeModal} aria-label={tr("close")}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <DialogContent dividers>
                    {active && (
                        <Stack spacing={1.25}>
                            <Row label={tr("Amount")} value={formatMobileAmount(active.amount, showDecimals)} />
                            <Row label={tr("Note")} value={<TxNoteMarkdown note={active.note} />} />
                            <Row
                                label={tr("Category")}
                                value={getCategoryName(active.categoryId) || '—'}
                            />
                            <Row
                                label={tr("Subcategory")}
                                value={getSubcategoryName(active.subcategoryId) || '—'}
                            />
                            <Row label={tr("Entry / User")} value={getEntryLabel(active)} />
                            <Row label={tr("Date")} value={fmtDate(active.transactionDate)} />
                        </Stack>
                    )}
                </DialogContent>

                <DialogActions sx={{ px: 2, pb: 2 }}>
                    {active && (
                        <>
                            <Button
                                variant="outlined"
                                startIcon={<EditOutlinedIcon />}
                                onClick={() => {
                                    onRowClick(active);
                                    closeModal();
                                }}
                            >

                                {tr("Edit")}
                            </Button>
                            <Button
                                color="error"
                                variant="contained"
                                startIcon={<DeleteOutlinedIcon />}
                                onClick={() => {
                                    onAskDelete(active.id);
                                    closeModal();
                                }}
                            >

                                {tr("Delete")}
                            </Button>
                        </>
                    )}
                </DialogActions>
            </Dialog>
        </>
    );
}

function Row({
    label,
    value,
    valueSx,
}: {
    label: string;
    value: React.ReactNode;
    valueSx?: React.ComponentProps<typeof Typography>['sx'];
}) {
    return (
        <Stack
            direction="row"
            spacing={1}
            sx={{
                alignItems: 'baseline',
            }}
        >
            <Typography variant="overline" sx={{ minWidth: 110, opacity: 0.8 }}>
                {label}
            </Typography>
            <Box sx={{ flex: 1, minWidth: 0, ...valueSx }}>
                {typeof value === 'string' || typeof value === 'number' ? (
                    <Typography variant="body2">{value}</Typography>
                ) : (
                    value
                )}
            </Box>
        </Stack>
    );
}
