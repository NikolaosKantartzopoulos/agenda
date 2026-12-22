'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Box, Button, Stack, TextField } from '@mui/material';
import toast from 'react-hot-toast';
import { useMeContext } from '@/contexts/me-context';

import { createCategory } from '../../_api/shopping-client';
import useShoppingError from '@/hooks/useShoppingError';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';
import type { CategoryId } from '../../_types/shopping-types';

type Props = {
    onCreated: (categoryId: CategoryId) => void;
    onSuccess: (msg: string) => void;
};

export default function CreateCategoryForm({ onCreated, onSuccess }: Props) {
    const { activeTeamId } = useMeContext();
    const { uiError, clearError, handleError } = useShoppingError();
    const displayNameFieldError = fieldErrorFor(uiError?.fieldErrors, 'displayName');
    const [name, setName] = React.useState('');
    const [busy, setBusy] = React.useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeTeamId) {
            toast.error(tr("No active team selected"));
            return;
        }
        const displayName = name.trim();
        if (!displayName) {
            toast.error(tr("Please enter a category name"));
            return;
        }
        setBusy(true);
        clearError();
        try {
            const data = await createCategory({ teamId: activeTeamId, displayName });
            setName('');
            onCreated(data.categoryId);
            onSuccess(tr("Category “{0}” created", [data.displayName]));
        } catch (err) {
            handleError(err);
        } finally {
            setBusy(false);
        }
    };

    return (
        <Box component="form" onSubmit={submit}>
            <Stack spacing={2}>
                {uiError && !displayNameFieldError && (
                    <Alert severity={uiError.severity} onClose={clearError} sx={{ borderRadius: 2 }}>
                        <strong>{uiError.title}</strong>
                        {uiError.description ? ` — ${uiError.description}` : null}
                    </Alert>
                )}

                <TextField
                    label={tr("Category name")}
                    value={name}
                    onChange={(e) => {
                        setName(e.target.value);
                        if (displayNameFieldError) clearError();
                    }}
                    size="small"
                    fullWidth
                    autoFocus
                    required
                    error={!!displayNameFieldError}
                    helperText={displayNameFieldError}
                />

                <Button
                    type="submit"
                    variant="contained"
                    disableElevation
                    disabled={busy || !activeTeamId || !name.trim()}
                    sx={{ textTransform: 'none', alignSelf: { xs: 'stretch', sm: 'flex-start' }, px: 3 }}
                >
                    {busy ? tr("Creating…") : tr("Create category")}
                </Button>
            </Stack>
        </Box>
    );
}
