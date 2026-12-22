'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Chip,
    InputAdornment,
    Snackbar,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import toast from 'react-hot-toast';
import { ArrowLeft, FolderPlus, GitBranchPlus, Plus, ShoppingBasket } from 'lucide-react';

import { useMeContext } from '@/contexts/me-context';
import useShoppingError from '@/hooks/useShoppingError';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';
import ShoppingMiniNavbar from '@/app/(protected)/shopping/_components/ShoppingMiniNavbar';
import { EmojiPicker } from '@/app/(protected)/shopping/_components/EmojiPicker';
import { createCategory, createItem, createSubcategory } from '../_api/shopping-client';
import { useShoppingTeamTree } from '../_hooks/useShoppingTeamTree';
import type {
    CategoryId,
    CategoryWithTreeDto,
    ShoppingTreeResponse,
    SubcategoryId,
    SubcategoryWithItemsDto,
} from '../_types/shopping-types';

type CreateIntent = 'category' | 'subcategory' | 'item';
type WizardStep =
    | 'choose'
    | 'category'
    | 'subcategory-category'
    | 'subcategory-details'
    | 'item-category'
    | 'item-subcategory'
    | 'item-details';

const INTENTS: Array<{
    value: CreateIntent;
    title: string;
    icon: React.ReactElement;
}> = [
    {
        value: 'category',
        get title() { return tr("Category"); },
        icon: <FolderPlus size={18} />,
    },
    {
        value: 'subcategory',
        get title() { return tr("Subcategory"); },
        icon: <GitBranchPlus size={18} />,
    },
    {
        value: 'item',
        get title() { return tr("Item"); },
        icon: <ShoppingBasket size={18} />,
    },
];

const STEP_TITLES: Record<WizardStep, { title: string; detail: string }> = {
    choose: {
        get title() { return tr("What do you want to add?"); },
        detail: '',
    },
    category: {
        get title() { return tr("Name the category"); },
        get detail() { return tr("This becomes a top-level shopping group."); },
    },
    'subcategory-category': {
        get title() { return tr("Choose a category"); },
        get detail() { return tr("The new subcategory will live inside it."); },
    },
    'subcategory-details': {
        get title() { return tr("Name the subcategory"); },
        get detail() { return tr("This section will appear under the selected category."); },
    },
    'item-category': {
        get title() { return tr("Choose a category"); },
        get detail() { return tr("First pick the group for the new item."); },
    },
    'item-subcategory': {
        get title() { return tr("Choose a subcategory"); },
        get detail() { return tr("Now pick the section where the item belongs."); },
    },
    'item-details': {
        get title() { return tr("Add item details"); },
        get detail() { return tr("Give the item a name and emoji for fast scanning."); },
    },
};

export default function ShoppingCreatePage() {
    const { tree, loading, error, reload } = useShoppingTeamTree();
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useShoppingError();

    const [step, setStep] = React.useState<WizardStep>('choose');
    const [categoryId, setCategoryId] = React.useState<CategoryId | ''>('');
    const [subcategoryId, setSubcategoryId] = React.useState<SubcategoryId | ''>('');
    const [categoryName, setCategoryName] = React.useState('');
    const [subcategoryName, setSubcategoryName] = React.useState('');
    const [itemName, setItemName] = React.useState('');
    const [emoji, setEmoji] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [successMsg, setSuccessMsg] = React.useState<string | null>(null);
    const emojiInputRef = React.useRef<HTMLInputElement>(null);

    const displayNameFieldError = fieldErrorFor(uiError?.fieldErrors, 'displayName');
    const selectedCategory = tree.find((c) => c.categoryId === categoryId) ?? null;
    const selectedSubcategory =
        selectedCategory?.subcategories.find((s) => s.subcategoryId === subcategoryId) ?? null;
    const subcategories = selectedCategory?.subcategories ?? [];
    const stepCopy = STEP_TITLES[step];

    const handleCloseSuccess = (_e?: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === 'clickaway') return;
        setSuccessMsg(null);
    };

    const chooseIntent = (nextIntent: CreateIntent) => {
        clearError();
        if (nextIntent === 'category') {
            setStep('category');
            return;
        }
        if (nextIntent === 'subcategory') {
            setStep('subcategory-category');
            return;
        }
        setStep('item-category');
    };

    const resetWizard = () => {
        clearError();
        setStep('choose');
        setCategoryId('');
        setSubcategoryId('');
        setCategoryName('');
        setSubcategoryName('');
        setItemName('');
        setEmoji('');
    };

    const goBack = () => {
        clearError();
        if (step === 'category' || step === 'subcategory-category' || step === 'item-category') {
            resetWizard();
            return;
        }
        if (step === 'subcategory-details') {
            setStep('subcategory-category');
            return;
        }
        if (step === 'item-subcategory') {
            setSubcategoryId('');
            setStep('item-category');
            return;
        }
        if (step === 'item-details') {
            setSubcategoryId('');
            setStep('item-subcategory');
        }
    };

    const selectCategoryForSubcategory = (id: CategoryId) => {
        clearError();
        setCategoryId(id);
        setSubcategoryId('');
        setStep('subcategory-details');
    };

    const selectCategoryForItem = (id: CategoryId) => {
        clearError();
        setCategoryId(id);
        setSubcategoryId('');
        setStep('item-subcategory');
    };

    const selectSubcategoryForItem = (id: SubcategoryId) => {
        clearError();
        setSubcategoryId(id);
        setStep('item-details');
    };

    const submitCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeTeamId) return toast.error(tr("No active team selected"));
        const displayName = categoryName.trim();
        if (!displayName) return toast.error(tr("Please enter a category name"));

        setBusy(true);
        clearError();
        try {
            const data = await createCategory({ teamId: activeTeamId, displayName });
            setCategoryId(data.categoryId);
            setCategoryName('');
            setSuccessMsg(tr("Category \"{0}\" created", [data.displayName]));
            await reload();
            resetWizard();
        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    const submitSubcategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeTeamId) return toast.error(tr("No active team selected"));
        if (!categoryId) return toast.error(tr("Please select a category"));
        const displayName = subcategoryName.trim();
        if (!displayName) return toast.error(tr("Please enter a subcategory name"));

        setBusy(true);
        clearError();
        try {
            const data = await createSubcategory({ categoryId, displayName }, activeTeamId);
            setSubcategoryId(data.subcategoryId);
            setSubcategoryName('');
            setSuccessMsg(tr("Subcategory \"{0}\" created", [data.displayName]));
            await reload();
            resetWizard();
        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    const submitItem = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeTeamId) return toast.error(tr("No active team selected"));
        if (!subcategoryId) return toast.error(tr("Please select a subcategory"));
        const displayName = itemName.trim();
        if (!displayName) return toast.error(tr("Please enter an item name"));
        if (!emoji.trim()) return toast.error(tr("Please choose an emoji"));

        setBusy(true);
        clearError();
        try {
            const data = await createItem(
                { subcategoryId, displayName, emoji: emoji.trim() },
                activeTeamId,
            );
            setItemName('');
            setEmoji('');
            setSuccessMsg(tr("Item \"{0}\" created", [data.displayName]));
            await reload();
            resetWizard();
        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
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
                {step === 'choose' && <IntentChooser onChoose={chooseIntent} />}

                {step === 'category' && (
                    <NameForm
                        label={tr("Category name")}
                        value={categoryName}
                        onChange={(value) => {
                            setCategoryName(value);
                            if (displayNameFieldError) clearError();
                        }}
                        submitLabel={tr("Create category")}
                        disabled={busy || !activeTeamId || !categoryName.trim()}
                        busy={busy}
                        onSubmit={submitCategory}
                        onBack={goBack}
                        error={displayNameFieldError}
                    />
                )}

                {step === 'subcategory-category' && (
                    <CategoryPicker
                        tree={tree}
                        loading={loading}
                        emptyText={tr("Create a category first, then add a subcategory under it.")}
                        onSelect={selectCategoryForSubcategory}
                        onBack={goBack}
                    />
                )}

                {step === 'subcategory-details' && (
                    <NameForm
                        label={tr("Subcategory name")}
                        value={subcategoryName}
                        onChange={(value) => {
                            setSubcategoryName(value);
                            if (displayNameFieldError) clearError();
                        }}
                        submitLabel={tr("Create subcategory")}
                        disabled={busy || !activeTeamId || !categoryId || !subcategoryName.trim()}
                        busy={busy}
                        onSubmit={submitSubcategory}
                        onBack={goBack}
                        selectedLabel={selectedCategory?.displayName}
                        error={displayNameFieldError}
                    />
                )}

                {step === 'item-category' && (
                    <CategoryPicker
                        tree={tree}
                        loading={loading}
                        emptyText={tr("Create a category and subcategory first, then add items.")}
                        onSelect={selectCategoryForItem}
                        onBack={goBack}
                    />
                )}

                {step === 'item-subcategory' && (
                    <SubcategoryPicker
                        subcategories={subcategories}
                        selectedCategory={selectedCategory}
                        onSelect={selectSubcategoryForItem}
                        onBack={goBack}
                    />
                )}

                {step === 'item-details' && (
                    <Box component="form" onSubmit={submitItem}>
                        <Stack spacing={1.5}>
                            <SelectedContext
                                categoryName={selectedCategory?.displayName}
                                subcategoryName={selectedSubcategory?.displayName}
                            />
                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                                <TextField
                                    label={tr("Item name")}
                                    value={itemName}
                                    onChange={(e) => {
                                        setItemName(e.target.value);
                                        if (displayNameFieldError) clearError();
                                    }}
                                    size="small"
                                    fullWidth
                                    required
                                    autoFocus
                                    error={!!displayNameFieldError}
                                    helperText={displayNameFieldError}
                                />
                                <TextField
                                    inputRef={emojiInputRef}
                                    label={tr("Emoji")}
                                    value={emoji}
                                    onChange={(e) => setEmoji(e.target.value)}
                                    size="small"
                                    required
                                    sx={{ width: { xs: '100%', sm: 150 }, flexShrink: 0 }}
                                    slotProps={{
                                        input: {
                                            endAdornment: (
                                                <InputAdornment position="end">
                                                    <EmojiPicker
                                                        value={emoji}
                                                        onChange={(value) => {
                                                            setEmoji(value);
                                                            requestAnimationFrame(() =>
                                                                emojiInputRef.current?.focus(),
                                                            );
                                                        }}
                                                    />
                                                </InputAdornment>
                                            ),
                                        },
                                        htmlInput: { maxLength: 8 },
                                    }}
                                />
                            </Stack>
                            <FormActions
                                onBack={goBack}
                                submitLabel={tr("Create item")}
                                busy={busy}
                                disabled={
                                    busy ||
                                    !activeTeamId ||
                                    !subcategoryId ||
                                    !itemName.trim() ||
                                    !emoji.trim()
                                }
                            />
                        </Stack>
                    </Box>
                )}
            </WizardPanel>

            <Snackbar
                open={!!successMsg}
                autoHideDuration={3000}
                onClose={handleCloseSuccess}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert
                    onClose={handleCloseSuccess}
                    severity="success"
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {successMsg}
                </Alert>
            </Snackbar>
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

function IntentChooser({ onChoose }: { onChoose: (intent: CreateIntent) => void }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: 0.85,
            }}
        >
            {INTENTS.map((intent) => (
                <Button
                    key={intent.value}
                    onClick={() => onChoose(intent.value)}
                    variant="outlined"
                    sx={{
                        flex: { xs: '1 1 100%', sm: '1 1 190px' },
                        minHeight: 58,
                        p: 1.15,
                        justifyContent: 'flex-start',
                        color: 'text.primary',
                    }}
                >
                    <Stack direction="row" spacing={0.9} sx={{ alignItems: 'center', minWidth: 0 }}>
                        <IconBox>{intent.icon}</IconBox>
                        <Typography
                            variant="body2"
                            sx={{
                                fontWeight: 800,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {intent.title}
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
                <Alert severity="info">{tr("This category has no subcategories yet.")}</Alert>
            )}
            <BackButton onBack={onBack} />
        </Stack>
    );
}

function NameForm({
    label,
    value,
    onChange,
    submitLabel,
    disabled,
    busy,
    onSubmit,
    onBack,
    selectedLabel,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    submitLabel: string;
    disabled: boolean;
    busy: boolean;
    onSubmit: (e: React.FormEvent) => void;
    onBack: () => void;
    selectedLabel?: string;
    error?: string;
}) {
    return (
        <Box component="form" onSubmit={onSubmit}>
            <Stack spacing={1.5}>
                {selectedLabel && <SelectedContext categoryName={selectedLabel} />}
                <TextField
                    label={label}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    size="small"
                    fullWidth
                    required
                    autoFocus
                    error={!!error}
                    helperText={error}
                />
                <FormActions
                    onBack={onBack}
                    submitLabel={submitLabel}
                    busy={busy}
                    disabled={disabled}
                />
            </Stack>
        </Box>
    );
}

function FormActions({
    onBack,
    submitLabel,
    busy,
    disabled,
}: {
    onBack: () => void;
    submitLabel: string;
    busy: boolean;
    disabled: boolean;
}) {
    return (
        <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={0.75}>
            <Button
                type="button"
                variant="outlined"
                onClick={onBack}
                startIcon={<ArrowLeft size={16} />}
                sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}
            >

                {tr("Back")}
            </Button>
            <Button
                type="submit"
                variant="contained"
                disableElevation
                disabled={disabled}
                startIcon={<Plus size={16} />}
                sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' }, px: 3 }}
            >
                {busy ? tr("Creating...") : submitLabel}
            </Button>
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
