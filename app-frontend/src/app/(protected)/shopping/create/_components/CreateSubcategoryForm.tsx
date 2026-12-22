'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Box, Button, MenuItem, Stack, TextField } from '@mui/material';
import toast from 'react-hot-toast';
import { useMeContext } from '@/contexts/me-context';

import { createSubcategory } from '../../_api/shopping-client';
import useShoppingError from '@/hooks/useShoppingError';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';

import type {
    CategoryId,
    CategoryWithTreeDto,
    ShoppingTreeResponse,
    SubcategoryId,
} from '../../_types/shopping-types';

type Props = {
    tree: ShoppingTreeResponse;
    disabled?: boolean;
    initialCategoryId?: CategoryId | '';
    onCreated: (categoryId: CategoryId, subcategoryId: SubcategoryId) => void;
    onSuccess: (msg: string) => void;
};

export default function CreateSubcategoryForm({
    tree,
    disabled,
    initialCategoryId = '',
    onCreated,
    onSuccess,
}: Props) {
    const [categoryId, setCategoryId] = React.useState<CategoryId | ''>(initialCategoryId);
    const [name, setName] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useShoppingError();
    const displayNameFieldError = fieldErrorFor(uiError?.fieldErrors, 'displayName');

    React.useEffect(() => {
        if (initialCategoryId) setCategoryId(initialCategoryId);
    }, [initialCategoryId]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!categoryId) {
            toast.error(tr("Please select a category"));
            return;
        }
        const displayName = name.trim();
        if (!displayName) {
            toast.error(tr("Please enter a subcategory name"));
            return;
        }
        setBusy(true);
        clearError();
        try {
            const data = await createSubcategory({ categoryId, displayName }, activeTeamId!);
            setName('');
            onCreated(categoryId, data.subcategoryId);
            onSuccess(tr("Subcategory “{0}” created", [data.displayName]));
        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    const noCategories = !disabled && tree.length === 0;

    return (
        <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
                {noCategories && (
                    <Alert severity="info" sx={{ borderRadius: 2 }}>

                        {tr("Create a category first, then add a subcategory under it.")}
                    </Alert>
                )}

                <TextField
                    select
                    label={tr("Category")}
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value as CategoryId)}
                    size="small"
                    fullWidth
                    required
                    disabled={disabled || noCategories}
                >
                    {tree.map((c: CategoryWithTreeDto) => (
                        <MenuItem key={c.categoryId} value={c.categoryId}>
                            {c.displayName}
                        </MenuItem>
                    ))}
                </TextField>

                {uiError && !displayNameFieldError && (
                    <Alert severity={uiError.severity} onClose={clearError} sx={{ borderRadius: 2 }}>
                        <strong>{uiError.title}</strong>
                        {uiError.description ? ` — ${uiError.description}` : null}
                    </Alert>
                )}

                <TextField
                    label={tr("Subcategory name")}
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        if (displayNameFieldError) clearError();
                    }}
                    size="small"
                    fullWidth
                    required
                    autoFocus
                    disabled={noCategories}
                    error={!!displayNameFieldError}
                    helperText={displayNameFieldError}
                />

                <Button
                    type="submit"
                    variant="contained"
                    disableElevation
                    disabled={busy || disabled || noCategories || !categoryId || !name.trim()}
                    sx={{ textTransform: 'none', alignSelf: { xs: 'stretch', sm: 'flex-start' }, px: 3 }}
                >
                    {busy ? tr("Creating…") : tr("Create subcategory")}
                </Button>
            </Stack>
        </Box>
    );
}
