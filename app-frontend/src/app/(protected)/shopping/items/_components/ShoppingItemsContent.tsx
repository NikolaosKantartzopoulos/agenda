'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    InputAdornment,
    MenuItem,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { Edit2, RefreshCw, Save, Search, Trash2, X } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import ShoppingMiniNavbar from '../../_components/ShoppingMiniNavbar';
import { EmojiPicker } from '../../_components/EmojiPicker';
import type {
    CategoryId,
    ShoppingTreeResponse,
    SubcategoryId,
    SubcategoryWithItemsDto,
} from '../../_types/shopping-types';
import type { UseShoppingItemsPageResult } from '../_hooks/useShoppingItemsPage';

export default function ShoppingItemsContent({
    uiError,
    clearError,
    loading,
    error,
    load,
    q,
    setQ,
    setSearchInputRef,
    onSearchKeyDown,
    rows,
    openEdit,
    onDelete,
    pendingDeleteId,
    cancelDelete,
    confirmDelete,
    deleteLoading,
    tree,
    editing,
    name,
    setName,
    emoji,
    setEmoji,
    editCategoryId,
    editSubcategoryId,
    setEditSubcategoryId,
    onEditCategoryChange,
    editSubcategories,
    saving,
    closeEdit,
    onSave,
}: UseShoppingItemsPageResult) {
    const t = useT();

    return (
        <Box
            sx={{
                p: 1.25,
                display: "grid",
                gap: 1,
                maxWidth: 720,
                margin: '0 auto'
            }}>
            <ShoppingMiniNavbar />
            {uiError && (
                <Alert severity={uiError.severity} onClose={clearError}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? ` — ${uiError.description}` : null}
                </Alert>
            )}
            <Stack
                direction="row"
                spacing={1}
                sx={{
                    alignItems: "center",
                    justifyContent: "space-between"
                }}>
                <Stack direction="row" spacing={1} sx={{
                    alignItems: "center"
                }}>
                    <Typography variant="body1" sx={{
                        fontWeight: 800
                    }}>

                        {tr("Items")}
                    </Typography>
                    {loading && <LoadingSpinner inline size={16} />}
                    <Tooltip title={tr("Reload")}>
                        <IconButton size="small" onClick={() => load()}>
                            <RefreshCw size={16} />
                        </IconButton>
                    </Tooltip>
                </Stack>

                <SearchField
                    size="small"
                    placeholder={t('common.search')}
                    value={q}
                    onValueChange={setQ}
                    onKeyDown={onSearchKeyDown}
                    inputRef={setSearchInputRef}
                    sx={{ minWidth: 180, maxWidth: 280 }}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={14} />
                                </InputAdornment>
                            ),
                        }
                    }}
                />
            </Stack>
            {error && (
                <Typography color="error" variant="body2">
                    {error}
                </Typography>
            )}
            <Card variant="outlined">
                <CardHeader
                    title={tr("All items")}
                    subheader={tr("{0} total", [rows.length])}
                    sx={{ p: 1 }}
                    slotProps={{
                        title: { fontWeight: 800, variant: 'subtitle2' }
                    }}
                />
                <CardContent sx={{ p: 0 }}>
                    <TableContainer>
                        <Table size="small" aria-label={tr("items table")}>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ width: '100%' }}>{tr("Item")}</TableCell>
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>

                                        {tr("Actions")}
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {rows.map((it) => (
                                    <TableRow hover key={it.itemId}>
                                        <TableCell sx={{ py: 0.75 }}>
                                            <Stack direction="row" spacing={1} sx={{
                                                alignItems: "center"
                                            }}>
                                                <span
                                                    aria-hidden="true"
                                                    style={{ fontSize: 18, lineHeight: 1 }}
                                                >
                                                    {it.emoji ?? ''}
                                                </span>
                                                <Box sx={{ minWidth: 0 }}>
                                                    <Typography
                                                        variant="body2"
                                                        noWrap
                                                        title={it.displayName}
                                                        sx={{
                                                            fontWeight: 600
                                                        }}
                                                    >
                                                        {it.displayName}
                                                    </Typography>
                                                    <Typography
                                                        variant="caption"
                                                        sx={{ opacity: 0.7 }}
                                                        noWrap
                                                        title={`${it.categoryName} • ${it.subcategoryName}`}
                                                    >
                                                        {it.categoryName} • {it.subcategoryName}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </TableCell>
                                        <TableCell align="right" sx={{ py: 0.25 }}>
                                            <Tooltip title={tr("Edit")}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => openEdit(it)}
                                                    aria-label={tr("edit item")}
                                                >
                                                    <Edit2 size={16} />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title={tr("Delete")}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => onDelete(it.itemId)}
                                                    aria-label={tr("delete item")}
                                                >
                                                    <Trash2 size={16} />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {rows.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell colSpan={2}>
                                            <Typography variant="body2" sx={{ opacity: 0.75 }}>

                                                {tr("No items found.")}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
            <EditItemDialog
                open={!!editing}
                tree={tree}
                name={name}
                setName={setName}
                emoji={emoji}
                setEmoji={setEmoji}
                categoryId={editCategoryId}
                subcategoryId={editSubcategoryId}
                subcategories={editSubcategories}
                onCategoryChange={onEditCategoryChange}
                onSubcategoryChange={setEditSubcategoryId}
                saving={saving}
                onClose={closeEdit}
                onSave={onSave}
            />
            <ConfirmDialog
                open={!!pendingDeleteId}
                title={tr("Delete item?")}
                body={tr("This cannot be undone.")}
                loading={deleteLoading}
                onCancel={cancelDelete}
                onConfirm={() => void confirmDelete()}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}

function EditItemDialog({
    open,
    tree,
    name,
    setName,
    emoji,
    setEmoji,
    categoryId,
    subcategoryId,
    subcategories,
    onCategoryChange,
    onSubcategoryChange,
    saving,
    onClose,
    onSave,
}: {
    open: boolean;
    tree: ShoppingTreeResponse;
    name: string;
    setName: (v: string) => void;
    emoji: string | null;
    setEmoji: (v: string) => void;
    categoryId: CategoryId | '';
    subcategoryId: SubcategoryId | '';
    subcategories: SubcategoryWithItemsDto[];
    onCategoryChange: (categoryId: CategoryId) => void;
    onSubcategoryChange: (subcategoryId: SubcategoryId) => void;
    saving: boolean;
    onClose: () => void;
    onSave: () => void;
}) {
    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
            <DialogTitle sx={{ pb: 1 }}>{tr("Edit item")}</DialogTitle>
            <DialogContent
                sx={{
                    // DialogTitle + DialogContent zeros top padding; restore room for outlined labels.
                    pt: '20px !important',
                    overflow: 'visible',
                }}
            >
                <Stack spacing={1.25}>
                    <TextField
                        select
                        label={tr("Category")}
                        value={categoryId}
                        onChange={(e) => onCategoryChange(e.target.value as CategoryId)}
                        size="small"
                        fullWidth
                    >
                        {tree.map((c) => (
                            <MenuItem key={c.categoryId} value={c.categoryId}>
                                {c.displayName}
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        select
                        label={tr("Subcategory")}
                        value={subcategoryId}
                        onChange={(e) => onSubcategoryChange(e.target.value as SubcategoryId)}
                        size="small"
                        fullWidth
                        disabled={!categoryId}
                    >
                        {subcategories.map((s) => (
                            <MenuItem key={s.subcategoryId} value={s.subcategoryId}>
                                {s.displayName}
                            </MenuItem>
                        ))}
                    </TextField>
                    <TextField
                        autoFocus
                        label={tr("Name")}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        size="small"
                    />
                    <Stack direction="row" spacing={1} sx={{
                        alignItems: "center"
                    }}>
                        <Typography variant="body2" sx={{ minWidth: 60 }}>

                            {tr("Emoji")}
                        </Typography>
                        <EmojiPicker value={emoji || ''} onChange={setEmoji} />
                    </Stack>
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 2, pb: 1.5 }}>
                <Button startIcon={<X size={16} />} onClick={onClose} disabled={saving}>

                    {tr("Cancel")}
                </Button>
                <Button
                    variant="contained"
                    startIcon={<Save size={16} />}
                    onClick={onSave}
                    disabled={!name.trim() || !subcategoryId || saving}
                >

                    {tr("Save")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
