'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import type React from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    InputAdornment,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Check, FolderTree, Pencil, Plus, Save, Search, Trash2, X } from 'lucide-react';
import { useT } from '@/i18n/I18nProvider';
import LoadingSpinner from '@/components/LoadingSpinner';
import ShoppingMiniNavbar from '../../_components/ShoppingMiniNavbar';
import type { CategoryWithTreeDto, SubcategoryWithItemsDto } from '../../_types/shopping-types';
import type { UseShoppingCategoriesPageResult } from '../_hooks/useShoppingCategoriesPage';

export default function ShoppingCategoriesContent({
    uiError,
    clearError,
    loading,
    error,
    pageSearchRef,
    catQuery,
    setCatQuery,
    subQuery,
    setSubQuery,
    selectedCatId,
    setSelectedCatId,
    editingCatId,
    catEditName,
    setCatEditName,
    editingSubId,
    subEditName,
    setSubEditName,
    newCatName,
    setNewCatName,
    newSubName,
    setNewSubName,
    deleteCatId,
    setDeleteCatId,
    deleteSubId,
    setDeleteSubId,
    selectedCat,
    filteredCats,
    filteredSubs,
    submitCreateCategory,
    startEditCategory,
    cancelEditCategory,
    saveEditCategory,
    deleteCategoryNow,
    submitCreateSub,
    startEditSub,
    cancelEditSub,
    saveEditSub,
    deleteSubNow,
}: UseShoppingCategoriesPageResult) {
    const t = useT();
    const categoryCount = filteredCats.length;
    const subcategoryCount = filteredCats.reduce((count, c) => count + c.subcategories.length, 0);
    const itemCount = filteredCats.reduce(
        (count, c) => count + c.subcategories.reduce((subTotal, s) => subTotal + s.items.length, 0),
        0,
    );
    const selectedItemCount =
        selectedCat?.subcategories.reduce((count, s) => count + s.items.length, 0) ?? 0;

    return (
        <Box
            sx={{
                py: { xs: 0.75, md: 1 },
                px: 0,
                display: 'grid',
                gap: { xs: 0.85, md: 1 },
                width: '100%',
                position: 'relative',
            }}
        >
            <ShoppingMiniNavbar />

            {uiError && (
                <Alert severity={uiError.severity} onClose={clearError} sx={{ py: 0.25 }}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? ` — ${uiError.description}` : null}
                </Alert>
            )}

            {error && (
                <Typography color="error" variant="body2">
                    {error}
                </Typography>
            )}

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: 'minmax(300px, 0.42fr) minmax(0, 1fr)' },
                    gap: { xs: 0.85, md: 1 },
                    alignItems: 'start',
                }}
            >
                <ManagementPanel
                    title={tr("Categories")}
                    countLabel={loading ? tr("Loading") : tr("{0} shown", [categoryCount])}
                    icon={<FolderTree size={16} />}
                    chips={[tr("{0} subcategories", [subcategoryCount]), tr("{0} items", [itemCount])]}
                >
                    <Stack spacing={1}>
                        <SearchField
                            size="small"
                            placeholder={t('common.search')}
                            value={catQuery}
                            onValueChange={setCatQuery}
                            inputRef={pageSearchRef}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search size={15} />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <Stack
                            component="form"
                            direction={{ xs: 'column', sm: 'row', md: 'column', lg: 'row' }}
                            spacing={0.75}
                            onSubmit={submitCreateCategory}
                        >
                            <TextField
                                size="small"
                                label={tr("New category")}
                                value={newCatName}
                                onChange={(e) => setNewCatName(e.target.value)}
                                fullWidth
                            />
                            <Button
                                type="submit"
                                variant="contained"
                                startIcon={<Plus size={16} />}
                                sx={{
                                    minHeight: 40,
                                    flexShrink: 0,
                                    alignSelf: { xs: 'stretch', lg: 'auto' },
                                }}
                            >

                                {tr("Add")}
                            </Button>
                        </Stack>

                        <Stack spacing={0.6}>
                            {filteredCats.map((category) => (
                                <CategoryRow
                                    key={category.categoryId}
                                    category={category}
                                    selected={selectedCatId === category.categoryId}
                                    editing={editingCatId === category.categoryId}
                                    editName={catEditName}
                                    setEditName={setCatEditName}
                                    onSelect={() => setSelectedCatId(category.categoryId)}
                                    onStartEdit={() => startEditCategory(category)}
                                    onCancelEdit={cancelEditCategory}
                                    onSaveEdit={saveEditCategory}
                                    onDelete={() => setDeleteCatId(category.categoryId)}
                                />
                            ))}

                            {!loading && filteredCats.length === 0 && (
                                <EmptyState text={tr("No categories found.")} />
                            )}

                            {loading && (
                                <Stack
                                    direction="row"
                                    spacing={0.75}
                                    sx={{ alignItems: 'center', px: 0.5 }}
                                >
                                    <LoadingSpinner inline size={16} />
                                    <Typography variant="body2" color="text.secondary">

                                        {tr("Loading categories")}
                                    </Typography>
                                </Stack>
                            )}
                        </Stack>
                    </Stack>
                </ManagementPanel>

                <ManagementPanel
                    title={selectedCat ? selectedCat.displayName : tr("Subcategories")}
                    countLabel={selectedCat ? tr("{0} shown", [filteredSubs.length]) : tr("No category")}
                    icon={<FolderTree size={16} />}
                    chips={
                        selectedCat
                            ? [
                                  tr("{0} total", [selectedCat.subcategories.length]),
                                  tr("{0} items", [selectedItemCount]),
                              ]
                            : []
                    }
                >
                    {selectedCat ? (
                        <Stack spacing={1}>
                            <Stack
                                direction={{ xs: 'column', sm: 'row' }}
                                spacing={0.75}
                                sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
                            >
                                <SearchField
                                    size="small"
                                    placeholder={t('common.search')}
                                    value={subQuery}
                                    onValueChange={setSubQuery}
                                    sx={{ flex: 1 }}
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <Search size={15} />
                                                </InputAdornment>
                                            ),
                                        },
                                    }}
                                />
                                <Stack
                                    component="form"
                                    direction={{ xs: 'column', sm: 'row' }}
                                    spacing={0.75}
                                    onSubmit={submitCreateSub}
                                    sx={{ flex: { xs: '0 0 auto', sm: '0 1 390px' } }}
                                >
                                    <TextField
                                        size="small"
                                        label={tr("New subcategory")}
                                        value={newSubName}
                                        onChange={(e) => setNewSubName(e.target.value)}
                                        fullWidth
                                    />
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        startIcon={<Plus size={16} />}
                                        sx={{ minHeight: 40, flexShrink: 0 }}
                                    >

                                        {tr("Add")}
                                    </Button>
                                </Stack>
                            </Stack>

                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: {
                                        xs: '1fr',
                                        sm: 'repeat(2, minmax(0, 1fr))',
                                        lg: 'repeat(3, minmax(0, 1fr))',
                                    },
                                    gap: 0.75,
                                }}
                            >
                                {filteredSubs.map((subcategory) => (
                                    <SubcategoryTile
                                        key={subcategory.subcategoryId}
                                        subcategory={subcategory}
                                        editing={editingSubId === subcategory.subcategoryId}
                                        editName={subEditName}
                                        setEditName={setSubEditName}
                                        onStartEdit={() => startEditSub(subcategory)}
                                        onCancelEdit={cancelEditSub}
                                        onSaveEdit={saveEditSub}
                                        onDelete={() => setDeleteSubId(subcategory.subcategoryId)}
                                    />
                                ))}
                            </Box>

                            {!loading && filteredSubs.length === 0 && (
                                <EmptyState text={tr("No subcategories found.")} />
                            )}
                        </Stack>
                    ) : (
                        <EmptyState text={tr("Choose a category to edit its subcategories.")} />
                    )}
                </ManagementPanel>
            </Box>

            <Dialog
                open={!!deleteCatId}
                onClose={() => setDeleteCatId(null)}
                fullWidth
                maxWidth="xs"
            >
                <DialogTitle>{tr("Delete category?")}</DialogTitle>
                <DialogContent>
                    <DialogContentText>

                        {tr("This removes the category, its subcategories, and every item inside it.")}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteCatId(null)} startIcon={<X size={16} />}>

                        {tr("Cancel")}
                    </Button>
                    <Button
                        onClick={deleteCategoryNow}
                        color="error"
                        variant="contained"
                        startIcon={<Trash2 size={16} />}
                    >

                        {tr("Delete")}
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={!!deleteSubId}
                onClose={() => setDeleteSubId(null)}
                fullWidth
                maxWidth="xs"
            >
                <DialogTitle>{tr("Delete subcategory?")}</DialogTitle>
                <DialogContent>
                    <DialogContentText>

                        {tr("This removes the subcategory and every item inside it.")}
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteSubId(null)} startIcon={<X size={16} />}>

                        {tr("Cancel")}
                    </Button>
                    <Button
                        onClick={deleteSubNow}
                        color="error"
                        variant="contained"
                        startIcon={<Trash2 size={16} />}
                    >

                        {tr("Delete")}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

function ManagementPanel({
    title,
    countLabel,
    icon,
    chips,
    children,
}: {
    title: string;
    countLabel: string;
    icon: React.ReactNode;
    chips: string[];
    children: React.ReactNode;
}) {
    return (
        <Box
            sx={{
                minWidth: 0,
                border: (theme) => `1px solid ${theme.palette.divider}`,
                borderRadius: 1.25,
                bgcolor: 'background.paper',
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    px: { xs: 1, md: 1.25 },
                    py: 0.85,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
                    bgcolor: (theme) =>
                        alpha(
                            theme.palette.primary.main,
                            theme.palette.mode === 'dark' ? 0.08 : 0.04,
                        ),
                }}
            >
                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', minWidth: 0 }}>
                    <Box
                        sx={{
                            display: 'grid',
                            placeItems: 'center',
                            width: 28,
                            height: 28,
                            borderRadius: 1,
                            color: 'primary.main',
                            bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
                            flexShrink: 0,
                        }}
                    >
                        {icon}
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            variant="subtitle2"
                            title={title}
                            sx={{
                                fontWeight: 800,
                                lineHeight: 1.15,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {countLabel}
                        </Typography>
                    </Box>
                </Stack>
                {chips.length > 0 && (
                    <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{
                            display: { xs: 'none', sm: 'flex' },
                            flexShrink: 0,
                        }}
                    >
                        {chips.map((chip) => (
                            <Chip key={chip} size="small" label={chip} variant="outlined" />
                        ))}
                    </Stack>
                )}
            </Box>
            <Box sx={{ p: { xs: 1, md: 1.25 } }}>{children}</Box>
        </Box>
    );
}

function CategoryRow({
    category,
    selected,
    editing,
    editName,
    setEditName,
    onSelect,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onDelete,
}: {
    category: CategoryWithTreeDto;
    selected: boolean;
    editing: boolean;
    editName: string;
    setEditName: (value: string) => void;
    onSelect: () => void;
    onStartEdit: () => void;
    onCancelEdit: () => void;
    onSaveEdit: () => void;
    onDelete: () => void;
}) {
    const itemCount = category.subcategories.reduce((count, s) => count + s.items.length, 0);

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) auto',
                gap: 0.5,
                alignItems: 'center',
                minHeight: 48,
                px: 0.5,
                py: 0.4,
                borderRadius: 1,
                border: (theme) =>
                    `1px solid ${
                        selected ? alpha(theme.palette.primary.main, 0.5) : 'transparent'
                    }`,
                bgcolor: (theme) =>
                    selected
                        ? alpha(
                              theme.palette.primary.main,
                              theme.palette.mode === 'dark' ? 0.16 : 0.08,
                          )
                        : 'transparent',
            }}
        >
            {editing ? (
                <TextField
                    size="small"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    fullWidth
                    autoFocus
                />
            ) : (
                <Button
                    onClick={onSelect}
                    variant="text"
                    sx={{
                        justifyContent: 'flex-start',
                        minWidth: 0,
                        minHeight: 40,
                        px: 0.75,
                        color: 'text.primary',
                    }}
                >
                    <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center', minWidth: 0 }}>
                        <Box
                            sx={{
                                display: 'grid',
                                placeItems: 'center',
                                width: 24,
                                height: 24,
                                borderRadius: 1,
                                bgcolor: (theme) => alpha(theme.palette.success.main, 0.12),
                                color: 'success.main',
                                flexShrink: 0,
                            }}
                        >
                            {selected ? <Check size={14} /> : <FolderTree size={14} />}
                        </Box>
                        <Box sx={{ minWidth: 0, textAlign: 'left' }}>
                            <Typography
                                variant="body2"
                                title={category.displayName}
                                sx={{
                                    fontWeight: 700,
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                {category.displayName}
                            </Typography>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ display: 'block', lineHeight: 1.25 }}
                            >
                                {category.subcategories.length}  {tr("subcategories /")} {itemCount}  {tr("items")}
                            </Typography>
                        </Box>
                    </Stack>
                </Button>
            )}

            <RowActions
                editing={editing}
                onStartEdit={onStartEdit}
                onCancelEdit={onCancelEdit}
                onSaveEdit={onSaveEdit}
                onDelete={onDelete}
                deleteLabel={tr("Delete category")}
                editLabel={tr("Edit category")}
            />
        </Box>
    );
}

function SubcategoryTile({
    subcategory,
    editing,
    editName,
    setEditName,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onDelete,
}: {
    subcategory: SubcategoryWithItemsDto;
    editing: boolean;
    editName: string;
    setEditName: (value: string) => void;
    onStartEdit: () => void;
    onCancelEdit: () => void;
    onSaveEdit: () => void;
    onDelete: () => void;
}) {
    return (
        <Box
            sx={{
                minWidth: 0,
                minHeight: 84,
                p: 0.9,
                display: 'grid',
                gridTemplateRows: '1fr auto',
                gap: 0.75,
                borderRadius: 1,
                border: (theme) => `1px solid ${theme.palette.divider}`,
                bgcolor: (theme) => alpha(theme.palette.background.default, 0.55),
            }}
        >
            {editing ? (
                <TextField
                    size="small"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    fullWidth
                    autoFocus
                />
            ) : (
                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant="body2"
                        title={subcategory.displayName}
                        sx={{
                            fontWeight: 800,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {subcategory.displayName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        {subcategory.items.length}  {tr("items")}
                    </Typography>
                </Box>
            )}

            <RowActions
                editing={editing}
                onStartEdit={onStartEdit}
                onCancelEdit={onCancelEdit}
                onSaveEdit={onSaveEdit}
                onDelete={onDelete}
                deleteLabel="Delete subcategory"
                editLabel="Edit subcategory"
            />
        </Box>
    );
}

function RowActions({
    editing,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onDelete,
    deleteLabel,
    editLabel,
}: {
    editing: boolean;
    onStartEdit: () => void;
    onCancelEdit: () => void;
    onSaveEdit: () => void;
    onDelete: () => void;
    deleteLabel: string;
    editLabel: string;
}) {
    return (
        <Stack
            direction="row"
            spacing={0.25}
            sx={{ justifyContent: 'flex-end', alignItems: 'center', flexShrink: 0 }}
        >
            {editing ? (
                <>
                    <Tooltip title={tr("Save")}>
                        <IconButton size="small" onClick={onSaveEdit} aria-label={tr("save")}>
                            <Save size={15} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={tr("Cancel")}>
                        <IconButton size="small" onClick={onCancelEdit} aria-label={tr("cancel")}>
                            <X size={15} />
                        </IconButton>
                    </Tooltip>
                </>
            ) : (
                <>
                    <Tooltip title={editLabel}>
                        <IconButton size="small" onClick={onStartEdit} aria-label={editLabel}>
                            <Pencil size={15} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title={deleteLabel}>
                        <IconButton
                            size="small"
                            color="error"
                            onClick={onDelete}
                            aria-label={deleteLabel}
                        >
                            <Trash2 size={15} />
                        </IconButton>
                    </Tooltip>
                </>
            )}
        </Stack>
    );
}

function EmptyState({ text }: { text: string }) {
    return (
        <Box
            sx={{
                minHeight: 92,
                display: 'grid',
                placeItems: 'center',
                border: (theme) => `1px dashed ${theme.palette.divider}`,
                borderRadius: 1,
                color: 'text.secondary',
                px: 2,
                textAlign: 'center',
            }}
        >
            <Typography variant="body2">{text}</Typography>
        </Box>
    );
}
