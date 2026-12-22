'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMemo, useRef, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button, Alert, Box, Card, CardContent, Stack, TextField, Typography } from '@mui/material';

import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import LoadingSpinner from '@/components/LoadingSpinner';
import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesSetupPage';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import { useT } from '@/i18n/I18nProvider';

export default function UpdateCategoryPage() {
    const translate = useT();
    const router = useRouter();
    const params = useSearchParams();

    const teamId = params.get('teamId') ?? '';
    const categoryId = params.get('categoryId') ?? '';

    const {
        // maps
        categoryById,

        // status
        loadingContext,
        hasLoadedOnce,
        error,

        // actions
        refreshContext,

        // mutations
        updateCategory,
        deleteCategory,
    } = useFinances();

    // Resolve current entity
    const entity = categoryId ? categoryById[categoryId] : undefined;

    // Local form state
    const [displayName, setDisplayName] = useState('');
    const [hexColor, setHexColor] = useState<string>('#1976d2');
    const [isDirty, setIsDirty] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(params.get('confirmDelete') === '1');
    const [bannerError, setBannerError] = useState<string | null>(null);

    const isValid = useMemo(() => displayName.trim().length > 0, [displayName]);

    // One-time init per categoryId to avoid snap-backs
    const initializedId = useRef<string | null>(null);
    const baselineRef = useRef<{ name: string; color: string } | null>(null);
    const triedRefreshOnce = useRef(false);

    useEffect(() => {
        let cancelled = false;

        async function ensureInitial() {
            if (initializedId.current === categoryId) return;

            if (!hasLoadedOnce && !entity && !triedRefreshOnce.current) {
                triedRefreshOnce.current = true;
                await refreshContext();
                if (cancelled) return;
            }

            const current = categoryById[categoryId];
            if (!current) return;

            const name = current.categoryDisplayName ?? '';
            const color = current.categoryHexColor ?? '#1976d2';

            setDisplayName(name);
            setHexColor(color);
            setIsDirty(false);
            setBannerError(null);

            baselineRef.current = { name, color };
            initializedId.current = categoryId;
        }

        if (teamId && categoryId) void ensureInitial();
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [teamId, categoryId]);

    // Handlers
    const onBack = () => {
        router.push(`/finances/categories/all?teamId=${teamId}`);
    };

    const onReset = () => {
        const item = baselineRef.current;
        if (!item) return;
        setDisplayName(item.name);
        setHexColor(item.color);
        setIsDirty(false);
        setBannerError(null);
    };

    const onClear = () => {
        setDisplayName('');
        setHexColor('#1976d2');
        setIsDirty(true);
        setBannerError(null);
    };

    const onUpdate = async () => {
        if (!categoryId || !isValid) return;
        setSaving(true);
        setBannerError(null);
        try {
            await updateCategory(categoryId, {
                displayName: displayName.trim(),
                hexColor,
            });
            onBack();
        } catch (e: any) {
            setBannerError(e?.api?.message ?? e?.message ?? tr('Failed to update category'));
        } finally {
            setSaving(false);
        }
    };

    const onDelete = async () => {
        if (!categoryId) return;
        setDeleting(true);
        setBannerError(null);
        try {
            await deleteCategory(categoryId);
            onBack();
        } catch (e: any) {
            setBannerError(e?.api?.message ?? e?.message ?? tr('Failed to delete category'));
        } finally {
            setDeleting(false);
        }
    };

    // Guards
    if (!teamId || !categoryId) {
        return (
            <Box sx={{ maxWidth: 720, mx: 'auto', p: { xs: 1, md: 3 } }}>
                <Alert severity="error">
                    {tr('Missing')} <code>teamId</code> {tr('or')} <code>categoryId</code> {tr('in URL.')}
                </Alert>
            </Box>
        );
    }

    if (loadingContext && !hasLoadedOnce && initializedId.current !== categoryId) {
        return (
            <Box sx={{ maxWidth: 720, mx: 'auto', p: { xs: 1, md: 3 } }}>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: 700,
                        mb: 1,
                    }}
                >
                    {tr('Update category')}
                </Typography>
                <LoadingSpinner centered />
            </Box>
        );
    }

    const entityNow = categoryById[categoryId];
    if (!entityNow && initializedId.current !== categoryId) {
        return (
            <Box sx={{ maxWidth: 720, mx: 'auto', p: { xs: 1, md: 3 } }}>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: 700,
                        mb: 1,
                    }}
                >
                    {tr('Update category')}
                </Typography>
                <Alert severity="error">{tr('Category not found.')}</Alert>
            </Box>
        );
    }

    return (
        <FinancesPageShell title={tr('Edit category')} maxWidth={720}>
            {bannerError && <Alert severity="error">{bannerError}</Alert>}
            {error && !bannerError && <Alert severity="error">{String(error)}</Alert>}
            <Card variant="outlined" sx={{ mt: bannerError || error ? 2 : 0 }}>
                <CardContent>
                    <Stack
                        component="form"
                        spacing={2}
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (isValid && !saving) onUpdate();
                        }}
                    >
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: 'minmax(0, 1fr) 100px',
                                gap: 2,
                                alignItems: 'start',
                            }}
                        >
                            {/* Name */}
                            <TextField
                                label={tr('Name')}
                                placeholder={translate('finances.categoryUtilitiesExample')}
                                value={displayName}
                                onChange={(e) => {
                                    setDisplayName(e.target.value);
                                    setIsDirty(true);
                                }}
                                fullWidth
                            />

                            {/* Color */}
                            <TextField
                                label={tr('Color')}
                                type="color"
                                value={hexColor}
                                onChange={(e) => {
                                    setHexColor(e.target.value);
                                    setIsDirty(true);
                                }}
                                sx={{ width: '100%', minWidth: 0 }}
                            />
                        </Box>

                        {/* Hidden submit to allow Enter to trigger onUpdate */}
                        <button type="submit" style={{ display: 'none' }} aria-hidden />
                    </Stack>

                    <Box
                        sx={{
                            mt: 2,
                        }}
                    >
                        <>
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
                                    <Button
                                        type="button"
                                        color="error"
                                        disabled={saving || deleting}
                                        onClick={() => setDeleteOpen(true)}
                                    >
                                        {tr('Delete')}
                                    </Button>
                                    <Button
                                        type="button"
                                        color="inherit"
                                        disabled={saving || deleting}
                                        onClick={onClear}
                                    >
                                        {tr('Clear')}
                                    </Button>
                                    <Button
                                        type="button"
                                        color="inherit"
                                        disabled={!isDirty || saving || deleting}
                                        onClick={onReset}
                                    >
                                        {tr('Reset')}
                                    </Button>
                                </Box>
                                <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                                    <Button
                                        type="button"
                                        variant="outlined"
                                        color="inherit"
                                        disabled={saving || deleting}
                                        onClick={onBack}
                                    >
                                        {tr('Cancel')}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="contained"
                                        disableElevation
                                        disabled={!isValid || saving || deleting}
                                        onClick={onUpdate}
                                    >
                                        {saving || deleting ? tr('Saving…') : tr('Save changes')}
                                    </Button>
                                </Box>
                            </Box>
                            <ConfirmDialog
                                open={deleteOpen}
                                loading={deleting}
                                title={tr('Delete category?')}
                                body={
                                    <>
                                        {tr('This will permanently delete')} <b>{displayName}</b>
                                        {tr('. This cannot be undone.')}
                                    </>
                                }
                                onCancel={() => !deleting && setDeleteOpen(false)}
                                onConfirm={() => {
                                    setDeleteOpen(false);
                                    void onDelete();
                                }}
                                confirmLabel={tr('Delete')}
                                confirmColor="error"
                            />
                        </>
                    </Box>
                </CardContent>
            </Card>
        </FinancesPageShell>
    );
}
