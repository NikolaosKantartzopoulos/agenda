'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    InputAdornment,
    MenuItem,
    Stack,
    TextField,
} from '@mui/material';
import toast from 'react-hot-toast';
import { useMeContext } from '@/contexts/me-context';

import { createItem } from '../../_api/shopping-client';
import useShoppingError from '@/hooks/useShoppingError';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';

import type {
    CategoryId,
    ShoppingTreeResponse,
    SubcategoryId,
    SubcategoryWithItemsDto,
} from '../../_types/shopping-types';

import { EmojiPicker } from '@/app/(protected)/shopping/_components/EmojiPicker';

type Props = {
    tree: ShoppingTreeResponse;
    disabled?: boolean;
    initialCategoryId?: CategoryId | '';
    initialSubcategoryId?: SubcategoryId | '';
    onCreated: () => void;
    onSuccess: (msg: string) => void;
};

export default function CreateItemForm({
    tree,
    disabled,
    initialCategoryId = '',
    initialSubcategoryId = '',
    onCreated,
    onSuccess,
}: Props) {
    const [categoryId, setCategoryId] = React.useState<CategoryId | ''>(initialCategoryId);
    const [subcategoryId, setSubcategoryId] = React.useState<SubcategoryId | ''>(initialSubcategoryId);
    const [name, setName] = React.useState('');
    const [emoji, setEmoji] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useShoppingError();
    const displayNameFieldError = fieldErrorFor(uiError?.fieldErrors, 'displayName');
    const emojiInputRef = React.useRef<HTMLInputElement>(null);

    const subcats: SubcategoryWithItemsDto[] =
        tree.find((c) => c.categoryId === categoryId)?.subcategories ?? [];

    React.useEffect(() => {
        if (initialCategoryId) setCategoryId(initialCategoryId);
    }, [initialCategoryId]);

    React.useEffect(() => {
        if (initialSubcategoryId) setSubcategoryId(initialSubcategoryId);
    }, [initialSubcategoryId]);

    const onCategoryChange = (cid: CategoryId) => {
        setCategoryId(cid);
        setSubcategoryId('');
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!subcategoryId) {
            toast.error(tr("Please select a subcategory"));
            return;
        }
        const displayName = name.trim();
        if (!displayName) {
            toast.error(tr("Please enter an item name"));
            return;
        }
        if (!emoji.trim()) {
            toast.error(tr("Please choose an emoji"));
            return;
        }
        setBusy(true);
        clearError();
        try {
            const data = await createItem(
                { subcategoryId, displayName, emoji: emoji.trim() },
                activeTeamId!
            );
            setName('');
            setEmoji('');
            onCreated();
            onSuccess(tr("Item “{0}” created", [data.displayName]));
        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    const noCategories = !disabled && tree.length === 0;
    const noSubcategories = !!categoryId && subcats.length === 0;

    return (
        <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
                {noCategories && (
                    <Alert severity="info" sx={{ borderRadius: 2 }}>

                        {tr("Create a category and subcategory first, then add items.")}
                    </Alert>
                )}

                <TextField
                    select
                    label={tr("Category")}
                    value={categoryId}
                    onChange={(e) => onCategoryChange(e.target.value as CategoryId)}
                    size="small"
                    fullWidth
                    required
                    disabled={disabled || noCategories}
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
                    onChange={(e) => setSubcategoryId(e.target.value as SubcategoryId)}
                    size="small"
                    fullWidth
                    required
                    disabled={!categoryId || disabled || noSubcategories}
                    helperText={
                        noSubcategories ? tr("This category has no subcategories yet.") : undefined
                    }
                >
                    {subcats.map((s) => (
                        <MenuItem key={s.subcategoryId} value={s.subcategoryId}>
                            {s.displayName}
                        </MenuItem>
                    ))}
                </TextField>

                {uiError && !displayNameFieldError && (
                    <Alert severity={uiError.severity} onClose={clearError} sx={{ borderRadius: 2 }}>
                        <strong>{uiError.title}</strong>
                        {uiError.description ? ` — ${uiError.description}` : null}
                    </Alert>
                )}

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                    <TextField
                        label={tr("Item name")}
                        value={name}
                        onChange={(e) => {
                            setName(e.target.value);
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
                        placeholder="🍞"
                        sx={{ width: { xs: '100%', sm: 140 }, flexShrink: 0 }}
                        slotProps={{
                            input: {
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <EmojiPicker
                                            value={emoji}
                                            onChange={(v) => {
                                                setEmoji(v);
                                                requestAnimationFrame(() =>
                                                    emojiInputRef.current?.focus()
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

                <Button
                    type="submit"
                    variant="contained"
                    disableElevation
                    disabled={
                        busy ||
                        disabled ||
                        noCategories ||
                        !subcategoryId ||
                        !name.trim() ||
                        !emoji.trim()
                    }
                    sx={{ textTransform: 'none', alignSelf: { xs: 'stretch', sm: 'flex-start' }, px: 3 }}
                >
                    {busy ? tr("Creating…") : tr("Create item")}
                </Button>
            </Stack>
        </Box>
    );
}
