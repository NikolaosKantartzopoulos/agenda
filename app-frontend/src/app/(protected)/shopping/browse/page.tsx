'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    IconButton,
    ListItemIcon,
    Menu,
    MenuItem,
    Stack,
    Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import toast from 'react-hot-toast';
import {
    ArrowLeft,
    FolderTree,
    GitBranch,
    ShoppingBasket,
    Trash2,
} from 'lucide-react';

import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { useMeContext } from '@/contexts/me-context';
import useShoppingError from '@/hooks/useShoppingError';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';
import ShoppingMiniNavbar from '@/app/(protected)/shopping/_components/ShoppingMiniNavbar';
import { ShoppingEditDialog } from '../_components/ShoppingEditDialog';
import {
    deleteCategory,
    deleteItem,
    deleteSubcategory,
    getShoppingTree,
    renameCategory,
    renameSubcategory,
    shoppingApiErrorForHandler,
    tryCall,
    updateItem,
} from '../_api/shopping-client';
import type {
    ApiError,
    CategoryId,
    CategoryWithTreeDto,
    ItemBriefDto,
    ItemId,
    ShoppingTreeResponse,
    SubcategoryId,
    SubcategoryWithItemsDto,
} from '../_types/shopping-types';

type BrowseMode = 'category' | 'subcategory' | 'item';
type BrowseStep =
    | 'choose'
    | 'categories'
    | 'subcategory-category'
    | 'subcategories'
    | 'item-category'
    | 'item-subcategory'
    | 'items';

type DeleteTarget =
    | { kind: 'category'; id: CategoryId; label: string }
    | { kind: 'subcategory'; id: SubcategoryId; label: string }
    | { kind: 'item'; id: ItemId; label: string };

type EditingTarget =
    | { kind: 'category'; category: CategoryWithTreeDto }
    | { kind: 'subcategory'; subcategory: SubcategoryWithItemsDto }
    | { kind: 'item'; item: ItemBriefDto };

const BROWSE_MODES: Array<{
    value: BrowseMode;
    title: string;
    icon: React.ReactElement;
}> = [
    { value: 'category', get title() { return tr("Categories"); }, icon: <FolderTree size={18} /> },
    { value: 'subcategory', get title() { return tr("Subcategories"); }, icon: <GitBranch size={18} /> },
    { value: 'item', get title() { return tr("Items"); }, icon: <ShoppingBasket size={18} /> },
];

const STEP_TITLES: Record<BrowseStep, { title: string; detail: string }> = {
    choose: {
        get title() { return tr("What do you want to browse?"); },
        detail: '',
    },
    categories: {
        get title() { return tr("Categories"); },
        get detail() { return tr("Edit or delete a top-level group."); },
    },
    'subcategory-category': {
        get title() { return tr("Choose a category"); },
        get detail() { return tr("Select the group whose subcategories you want to manage."); },
    },
    subcategories: {
        get title() { return tr("Subcategories"); },
        get detail() { return tr("Edit or delete sections in the selected category."); },
    },
    'item-category': {
        get title() { return tr("Choose a category"); },
        get detail() { return tr("Select the group that contains the items."); },
    },
    'item-subcategory': {
        get title() { return tr("Choose a subcategory"); },
        get detail() { return tr("Select the section that contains the items."); },
    },
    items: {
        get title() { return tr("Items"); },
        get detail() { return tr("Edit or delete items in the selected section."); },
    },
};

export default function ShoppingBrowsePage() {
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useShoppingError();
    const [tree, setTree] = React.useState<ShoppingTreeResponse>([]);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [step, setStep] = React.useState<BrowseStep>('choose');
    const [categoryId, setCategoryId] = React.useState<CategoryId | ''>('');
    const [subcategoryId, setSubcategoryId] = React.useState<SubcategoryId | ''>('');
    const [editing, setEditing] = React.useState<EditingTarget | null>(null);
    const [editName, setEditName] = React.useState('');
    const [editEmoji, setEditEmoji] = React.useState('');
    const [saving, setSaving] = React.useState(false);
    const [deleteTarget, setDeleteTarget] = React.useState<DeleteTarget | null>(null);
    const [deleteLoading, setDeleteLoading] = React.useState(false);

    const displayNameFieldError = fieldErrorFor(uiError?.fieldErrors, 'displayName');
    const selectedCategory = tree.find((category) => category.categoryId === categoryId) ?? null;
    const selectedSubcategory =
        selectedCategory?.subcategories.find(
            (subcategory) => subcategory.subcategoryId === subcategoryId,
        ) ?? null;
    const stepCopy = STEP_TITLES[step];

    const onApiError = (err: ApiError) => {
        handleError(shoppingApiErrorForHandler(err));
    };

    const load = React.useCallback(async () => {
        if (!activeTeamId) return;
        setLoading(true);
        setError(null);
        const [data, err] = await tryCall(getShoppingTree(activeTeamId));
        if (err) setError(err.message);
        if (data) setTree(data);
        setLoading(false);
    }, [activeTeamId]);

    React.useEffect(() => {
        void load();
    }, [load]);

    const chooseMode = (mode: BrowseMode) => {
        clearError();
        setEditing(null);
        setCategoryId('');
        setSubcategoryId('');
        if (mode === 'category') {
            setStep('categories');
            return;
        }
        if (mode === 'subcategory') {
            setStep('subcategory-category');
            return;
        }
        setStep('item-category');
    };

    const resetBrowse = () => {
        clearError();
        setStep('choose');
        setCategoryId('');
        setSubcategoryId('');
        setEditing(null);
    };

    const goBack = () => {
        clearError();
        setEditing(null);
        if (step === 'categories' || step === 'subcategory-category' || step === 'item-category') {
            resetBrowse();
            return;
        }
        if (step === 'subcategories') {
            setCategoryId('');
            setStep('subcategory-category');
            return;
        }
        if (step === 'item-subcategory') {
            setCategoryId('');
            setSubcategoryId('');
            setStep('item-category');
            return;
        }
        if (step === 'items') {
            setSubcategoryId('');
            setStep('item-subcategory');
        }
    };

    const openEdit = (target: EditingTarget) => {
        clearError();
        setEditing(target);
        if (target.kind === 'category') {
            setEditName(target.category.displayName);
            setEditEmoji('');
        } else if (target.kind === 'subcategory') {
            setEditName(target.subcategory.displayName);
            setEditEmoji('');
        } else {
            setEditName(target.item.displayName);
            setEditEmoji(target.item.emoji ?? '');
        }
    };

    const closeEdit = () => {
        clearError();
        setEditing(null);
        setEditName('');
        setEditEmoji('');
    };

    const saveEdit = async () => {
        if (!editing || !activeTeamId) return;
        const displayName = editName.trim();
        if (!displayName) {
            toast.error(tr("Name is required"));
            return;
        }

        setSaving(true);
        clearError();
        if (editing.kind === 'category') {
            const [, err] = await tryCall(
                renameCategory(editing.category.categoryId, { displayName }, activeTeamId),
            );
            setSaving(false);
            if (err) return onApiError(err);
            toast.success(tr("Category updated"));
        } else if (editing.kind === 'subcategory') {
            const [, err] = await tryCall(
                renameSubcategory(editing.subcategory.subcategoryId, { displayName }, activeTeamId),
            );
            setSaving(false);
            if (err) return onApiError(err);
            toast.success(tr("Subcategory updated"));
        } else {
            if (!selectedSubcategory) {
                setSaving(false);
                return;
            }
            const [, err] = await tryCall(
                updateItem(
                    editing.item.itemId,
                    {
                        subcategoryId: selectedSubcategory.subcategoryId,
                        displayName,
                        emoji: editEmoji.trim() || null,
                    },
                    activeTeamId,
                ),
            );
            setSaving(false);
            if (err) return onApiError(err);
            toast.success(tr("Item updated"));
        }
        closeEdit();
        await load();
    };

    const confirmDelete = async () => {
        if (!deleteTarget || !activeTeamId) return;
        setDeleteLoading(true);
        const [, err] =
            deleteTarget.kind === 'category'
                ? await tryCall(deleteCategory(deleteTarget.id, activeTeamId))
                : deleteTarget.kind === 'subcategory'
                  ? await tryCall(deleteSubcategory(deleteTarget.id, activeTeamId))
                  : await tryCall(deleteItem(deleteTarget.id, activeTeamId));
        setDeleteLoading(false);
        if (err) return onApiError(err);

        toast.success(tr("{0} deleted", [deleteLabel(deleteTarget.kind)]));
        setDeleteTarget(null);
        setEditing(null);
        if (deleteTarget.kind === 'category') {
            setCategoryId('');
            if (step !== 'categories') setStep('choose');
        }
        if (deleteTarget.kind === 'subcategory') {
            setSubcategoryId('');
            if (step === 'items') setStep('item-subcategory');
        }
        await load();
    };

    return (
        <Box
            sx={{
                py: { xs: 0.75, md: 1 },
                px: 0,
                mx: 'auto',
                width: '100%',
                display: 'grid',
                gap: { xs: 0.85, md: 1 },
            }}
        >
            <ShoppingMiniNavbar />

            {error && (
                <Alert severity="error" sx={{ py: 0.25 }}>
                    {error}
                </Alert>
            )}

            {uiError && !displayNameFieldError && (
                <Alert severity={uiError.severity} onClose={clearError} sx={{ py: 0.25 }}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? ` - ${uiError.description}` : null}
                </Alert>
            )}

            <WizardPanel title={stepCopy.title} detail={stepCopy.detail}>
                {step === 'choose' && <ModeChooser onChoose={chooseMode} />}

                {step === 'categories' && (
                    <Stack spacing={1.25}>
                        <ChoiceGrid>
                            {tree.map((category) => (
                                <ManageChoice
                                    key={category.categoryId}
                                    title={category.displayName}
                                    onEdit={() => openEdit({ kind: 'category', category })}
                                    onDelete={() =>
                                        setDeleteTarget({
                                            kind: 'category',
                                            id: category.categoryId,
                                            label: category.displayName,
                                        })
                                    }
                                />
                            ))}
                        </ChoiceGrid>
                        {tree.length === 0 && (
                            <Alert severity="info">
                                {loading ? tr("Loading categories.") : tr("No categories yet.")}
                            </Alert>
                        )}
                        <BackButton onBack={goBack} />
                    </Stack>
                )}

                {step === 'subcategory-category' && (
                    <CategoryPicker
                        tree={tree}
                        loading={loading}
                        emptyText={tr("No categories yet.")}
                        onSelect={(id) => {
                            setCategoryId(id);
                            setStep('subcategories');
                        }}
                        onBack={goBack}
                    />
                )}

                {step === 'subcategories' && (
                    <Stack spacing={1.25}>
                        <SelectedContext categoryName={selectedCategory?.displayName} />
                        <ChoiceGrid>
                            {(selectedCategory?.subcategories ?? []).map((subcategory) => (
                                <ManageChoice
                                    key={subcategory.subcategoryId}
                                    title={subcategory.displayName}
                                    onEdit={() => openEdit({ kind: 'subcategory', subcategory })}
                                    onDelete={() =>
                                        setDeleteTarget({
                                            kind: 'subcategory',
                                            id: subcategory.subcategoryId,
                                            label: subcategory.displayName,
                                        })
                                    }
                                />
                            ))}
                        </ChoiceGrid>
                        {selectedCategory?.subcategories.length === 0 && (
                            <Alert severity="info">{tr("This category has no subcategories.")}</Alert>
                        )}
                        <BackButton onBack={goBack} />
                    </Stack>
                )}

                {step === 'item-category' && (
                    <CategoryPicker
                        tree={tree}
                        loading={loading}
                        emptyText={tr("No categories yet.")}
                        onSelect={(id) => {
                            setCategoryId(id);
                            setStep('item-subcategory');
                        }}
                        onBack={goBack}
                    />
                )}

                {step === 'item-subcategory' && (
                    <SubcategoryPicker
                        subcategories={selectedCategory?.subcategories ?? []}
                        selectedCategory={selectedCategory}
                        onSelect={(id) => {
                            setSubcategoryId(id);
                            setStep('items');
                        }}
                        onBack={goBack}
                    />
                )}

                {step === 'items' && (
                    <Stack spacing={1.25}>
                        <SelectedContext
                            categoryName={selectedCategory?.displayName}
                            subcategoryName={selectedSubcategory?.displayName}
                        />
                        <ChoiceGrid>
                            {(selectedSubcategory?.items ?? []).map((item) => (
                                <ManageChoice
                                    key={item.itemId}
                                    title={`${item.emoji ? `${item.emoji} ` : ''}${item.displayName}`}
                                    onEdit={() => openEdit({ kind: 'item', item })}
                                    onDelete={() =>
                                        setDeleteTarget({
                                            kind: 'item',
                                            id: item.itemId,
                                            label: item.displayName,
                                        })
                                    }
                                />
                            ))}
                        </ChoiceGrid>
                        {selectedSubcategory?.items.length === 0 && (
                            <Alert severity="info">{tr("This subcategory has no items.")}</Alert>
                        )}
                        <BackButton onBack={goBack} />
                    </Stack>
                )}
            </WizardPanel>

            <ShoppingEditDialog
                open={!!editing}
                title={editing ? `${tr("Edit")} ${deleteLabel(editing.kind)}` : tr("Edit")}
                showEmoji={editing?.kind === 'item'}
                name={editName}
                emoji={editEmoji}
                saving={saving}
                fieldError={displayNameFieldError}
                setName={(value) => {
                    setEditName(value);
                    if (displayNameFieldError) clearError();
                }}
                setEmoji={setEditEmoji}
                onClose={closeEdit}
                onSave={saveEdit}
            />

            <ConfirmDialog
                open={!!deleteTarget}
                title={deleteTarget ? tr("Delete {0}?", [deleteLabel(deleteTarget.kind)]) : tr("Delete?")}
                body={
                    deleteTarget
                        ? deleteBody(deleteTarget.kind, deleteTarget.label)
                        : tr("This cannot be undone.")
                }
                loading={deleteLoading}
                onCancel={() => {
                    if (!deleteLoading) setDeleteTarget(null);
                }}
                onConfirm={() => void confirmDelete()}
                confirmLabel={tr("Delete")}
                confirmIcon={<Trash2 size={16} />}
            />
        </Box>
    );
}

function WizardPanel({
    title,
    detail,
    children,
}: {
    title: string;
    detail: string;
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
                    py: 1,
                    borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
                    bgcolor: (theme) =>
                        alpha(
                            theme.palette.primary.main,
                            theme.palette.mode === 'dark' ? 0.08 : 0.04,
                        ),
                }}
            >
                <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
                    {title}
                </Typography>
                {detail && (
                    <Typography variant="body2" color="text.secondary">
                        {detail}
                    </Typography>
                )}
            </Box>
            <Box sx={{ p: { xs: 1, sm: 1.25, md: 1.5 } }}>{children}</Box>
        </Box>
    );
}

function ModeChooser({ onChoose }: { onChoose: (mode: BrowseMode) => void }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 0.85,
            }}
        >
            {BROWSE_MODES.map((mode) => (
                <Button
                    key={mode.value}
                    onClick={() => onChoose(mode.value)}
                    variant="outlined"
                    sx={{
                        flex: { xs: '1 1 100%', sm: '1 1 0' },
                        minWidth: 0,
                        minHeight: 58,
                        p: 1.15,
                        justifyContent: 'flex-start',
                        color: 'text.primary',
                    }}
                >
                    <Stack direction="row" spacing={0.9} sx={{ alignItems: 'center', minWidth: 0 }}>
                        <IconBox>{mode.icon}</IconBox>
                        <Typography
                            variant="body2"
                            sx={{
                                fontWeight: 800,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {mode.title}
                        </Typography>
                    </Stack>
                </Button>
            ))}
        </Box>
    );
}

function CategoryPicker({
    tree,
    loading,
    emptyText,
    onSelect,
    onBack,
}: {
    tree: ShoppingTreeResponse;
    loading: boolean;
    emptyText: string;
    onSelect: (categoryId: CategoryId) => void;
    onBack: () => void;
}) {
    return (
        <Stack spacing={1.25}>
            {tree.length > 0 ? (
                <ChoiceGrid>
                    {tree.map((category) => (
                        <ChoiceButton
                            key={category.categoryId}
                            title={category.displayName}
                            onClick={() => onSelect(category.categoryId)}
                        />
                    ))}
                </ChoiceGrid>
            ) : (
                <Alert severity="info">{loading ? tr("Loading categories.") : emptyText}</Alert>
            )}
            <BackButton onBack={onBack} />
        </Stack>
    );
}

function SubcategoryPicker({
    subcategories,
    selectedCategory,
    onSelect,
    onBack,
}: {
    subcategories: SubcategoryWithItemsDto[];
    selectedCategory: CategoryWithTreeDto | null;
    onSelect: (subcategoryId: SubcategoryId) => void;
    onBack: () => void;
}) {
    return (
        <Stack spacing={1.25}>
            <SelectedContext categoryName={selectedCategory?.displayName} />
            {subcategories.length > 0 ? (
                <ChoiceGrid>
                    {subcategories.map((subcategory) => (
                        <ChoiceButton
                            key={subcategory.subcategoryId}
                            title={subcategory.displayName}
                            onClick={() => onSelect(subcategory.subcategoryId)}
                        />
                    ))}
                </ChoiceGrid>
            ) : (
                <Alert severity="info">{tr("This category has no subcategories.")}</Alert>
            )}
            <BackButton onBack={onBack} />
        </Stack>
    );
}

function ChoiceGrid({ children }: { children: React.ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 0.75,
            }}
        >
            {children}
        </Box>
    );
}

function ChoiceButton({ title, onClick }: { title: string; onClick: () => void }) {
    return (
        <Button
            onClick={onClick}
            variant="outlined"
            sx={{
                flex: {
                    xs: '1 1 calc(50% - 6px)',
                    sm: '0 0 220px',
                    md: '0 0 240px',
                },
                minHeight: 38,
                px: 1.25,
                py: 0.75,
                justifyContent: 'flex-start',
                color: 'text.primary',
            }}
        >
            <Typography
                variant="body2"
                title={title}
                sx={{
                    fontWeight: 800,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    textAlign: 'left',
                }}
            >
                {title}
            </Typography>
        </Button>
    );
}

function ManageChoice({
    title,
    onEdit,
    onDelete,
}: {
    title: string;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);
    const menuId = React.useId();
    const buttonId = `${menuId}-button`;
    const menuOpen = Boolean(anchorEl);
    const closeMenu = () => setAnchorEl(null);

    return (
        <Box
            sx={{
                flex: {
                    xs: '1 1 calc(50% - 6px)',
                    sm: '0 0 220px',
                    md: '0 0 240px',
                },
                minWidth: 0,
                minHeight: 42,
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) auto',
                alignItems: 'center',
                gap: 0.25,
                border: (theme) => `1px solid ${theme.palette.divider}`,
                borderRadius: 1,
                bgcolor: 'background.paper',
                px: 0.75,
            }}
        >
            <Typography
                variant="body2"
                title={title}
                sx={{
                    minWidth: 0,
                    fontWeight: 800,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                }}
            >
                {title}
            </Typography>
            <IconButton
                id={buttonId}
                size="small"
                aria-label={tr("Actions for {0}", [title])}
                aria-haspopup="menu"
                aria-controls={menuOpen ? menuId : undefined}
                aria-expanded={menuOpen}
                onClick={(event) => setAnchorEl(event.currentTarget)}
            >
                <SettingsOutlinedIcon fontSize="small" />
            </IconButton>
            <Menu
                anchorEl={anchorEl}
                open={menuOpen}
                onClose={closeMenu}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ list: { id: menuId, 'aria-labelledby': buttonId } }}
            >
                <MenuItem
                    onClick={() => {
                        closeMenu();
                        onEdit();
                    }}
                    sx={{ color: 'primary.main' }}
                >
                    <ListItemIcon sx={{ color: 'inherit' }}>
                        <EditOutlinedIcon fontSize="small" />
                    </ListItemIcon>
                    {tr("Edit")}
                </MenuItem>
                <MenuItem
                    onClick={() => {
                        closeMenu();
                        onDelete();
                    }}
                    sx={{ color: 'error.main' }}
                >
                    <ListItemIcon sx={{ color: 'inherit' }}>
                        <DeleteOutlinedIcon fontSize="small" />
                    </ListItemIcon>
                    {tr("Delete")}
                </MenuItem>
            </Menu>
        </Box>
    );
}

function SelectedContext({
    categoryName,
    subcategoryName,
}: {
    categoryName?: string;
    subcategoryName?: string;
}) {
    return (
        <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', rowGap: 0.5 }}>
            {categoryName && (
                <Chip size="small" color="primary" variant="outlined" label={categoryName} />
            )}
            {subcategoryName && (
                <Chip size="small" color="success" variant="outlined" label={subcategoryName} />
            )}
        </Stack>
    );
}

function BackButton({ onBack }: { onBack: () => void }) {
    return (
        <Button
            type="button"
            variant="outlined"
            onClick={onBack}
            startIcon={<ArrowLeft size={16} />}
            sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}
        >

            {tr("Back")}
        </Button>
    );
}

function IconBox({ children }: { children: React.ReactNode }) {
    return (
        <Box
            sx={{
                display: 'grid',
                placeItems: 'center',
                width: 32,
                height: 32,
                borderRadius: 1,
                color: 'primary.main',
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
                flexShrink: 0,
            }}
        >
            {children}
        </Box>
    );
}

function deleteLabel(kind: DeleteTarget['kind'] | EditingTarget['kind']) {
    if (kind === 'category') return 'category';
    if (kind === 'subcategory') return 'subcategory';
    return 'item';
}

function deleteBody(kind: DeleteTarget['kind'], label: string) {
    if (kind === 'category') {
        return tr("Delete \"{0}\"? Its subcategories and items will also be removed.", [label]);
    }
    if (kind === 'subcategory') {
        return tr("Delete \"{0}\"? Its items will also be removed.", [label]);
    }
    return tr("Delete \"{0}\"?", [label]);
}
