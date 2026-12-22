'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Button,
    Box,
    Paper,
    Stack,
    TextField,
    Typography,
    FormControl,
    InputLabel,
    Select as MUISelect,
    MenuItem,
    Alert,
} from '@mui/material';

import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import useFinancesError from '@/app/(protected)/finances/_hooks/useFinancesError';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';
import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesSetupPage';
import { useT } from '@/i18n/I18nProvider';

type TxType = 'INCOME' | 'EXPENSE';

export default function CreateCategoryPage() {
    const translate = useT();
    const router = useRouter();
    const { createCategory } = useFinances();
    const { uiError, clearError, handleError } = useFinancesError();

    const displayNameFieldError = fieldErrorFor(uiError?.fieldErrors, 'displayName');
    const hasInlineFieldErrors = !!displayNameFieldError;

    const [loading, setLoading] = useState(false);

    const [displayName, setDisplayName] = useState('');
    const [transactionType, setTransactionType] = useState<TxType>('EXPENSE');
    const [hexColor, setHexColor] = useState<string>('#1976d2');

    const isValid = !!displayName.trim();

    // focus the name input on mount
    const nameRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        nameRef.current?.focus();
        nameRef.current?.select?.();
    }, []);

    const onBack = () => router.push('/finances/categories/all');

    const onClear = () => {
        setDisplayName('');
        setTransactionType('EXPENSE');
        setHexColor('#1976d2');
        clearError();
    };

    const doCreate = async () => {
        if (!isValid || loading) return;
        setLoading(true);
        clearError();
        try {
            await createCategory({ displayName, transactionType, hexColor });
            router.push('/finances/categories/all');
        } catch (e: unknown) {
            handleError(e);
        } finally {
            setLoading(false);
        }
    };

    const onSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        void doCreate();
    };

    return (
        <FinancesPageShell
            title={tr('New category')}
            subtitle={tr('Income or expense group for your budget.')}
            maxWidth={720}
        >
            {uiError && !hasInlineFieldErrors && (
                <Alert severity={uiError.severity} sx={{ mb: 2 }} onClose={clearError}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}
            <Paper
                component="form"
                onChange={() => {
                    if (uiError) clearError();
                }}
                onSubmit={onSubmit}
                sx={{ p: 2 }}
                elevation={1}
            >
                {/* Hidden submit button so Enter in text fields submits */}
                <button type="submit" style={{ display: 'none' }} aria-hidden />

                <Stack spacing={2}>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(0, 1fr) 100px',
                            gap: 2,
                            alignItems: 'start',
                        }}
                    >
                        <TextField
                            label={tr('Name')}
                            inputRef={nameRef}
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder={translate('finances.categoryNameExample')}
                            required
                            fullWidth
                            error={!!displayNameFieldError}
                            helperText={displayNameFieldError}
                        />

                        <TextField
                            sx={{ width: '100%', minWidth: 0 }}
                            label={tr('Color')}
                            type="color"
                            value={hexColor}
                            onChange={(e) => setHexColor(e.target.value)}
                            slotProps={{
                                htmlInput: { 'aria-label': tr('Category color') },
                            }}
                        />
                    </Box>
                    <FormControl fullWidth>
                        <InputLabel id="tx-type-label">{tr('Type')}</InputLabel>
                        <MUISelect<TxType>
                            labelId="tx-type-label"
                            label={tr('Type')}
                            value={transactionType}
                            onChange={(e) => setTransactionType(e.target.value as TxType)}
                            sx={{ textTransform: 'none' }}
                        >
                            <MenuItem value="INCOME" sx={{ textTransform: 'none' }}>
                                {tr('Income')}
                            </MenuItem>
                            <MenuItem value="EXPENSE" sx={{ textTransform: 'none' }}>
                                {tr('Expense')}
                            </MenuItem>
                        </MUISelect>
                    </FormControl>
                </Stack>

                <Box sx={{ mt: 2 }}>
                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 1,
                            alignItems: 'center',
                            borderTop: 1,
                            borderColor: 'divider',
                            pt: 2.5,
                            '& .MuiButton-root': { minHeight: 40, borderRadius: 2 },
                        }}
                    >
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            <Button type="button" color="inherit" disabled={loading} onClick={onClear}>
                                {tr('Clear')}
                            </Button>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                            <Button
                                type="button"
                                variant="outlined"
                                color="inherit"
                                disabled={loading}
                                onClick={onBack}
                            >
                                {tr('Cancel')}
                            </Button>
                            <Button
                                type="button"
                                variant="contained"
                                disableElevation
                                disabled={!isValid || loading}
                                onClick={doCreate}
                            >
                                {loading ? tr('Saving…') : tr('Create')}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Paper>
        </FinancesPageShell>
    );
}
