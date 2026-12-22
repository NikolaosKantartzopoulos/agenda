'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMemo, useRef, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, Box, Card, CardContent, Stack, TextField, Typography, Button } from '@mui/material';

import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import FinancesPageShell from '../../_components/FinancesSetupPage';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import useFinancesUi from '@/app/(protected)/finances/_hooks/useFinancesUi';
import { useT } from '@/i18n/I18nProvider';

type TxType = 'INCOME' | 'EXPENSE';

export default function UpdateSubcategoryPage() {
    const translate = useT();
    const router = useRouter();
    const params = useSearchParams();

    const teamId = params.get('teamId') ?? '';
    const subcategoryId = params.get('subcategoryId') ?? '';

    const { userContextData } = useMeContext();
    const { money } = useFinancesUi();

    const {
        // data + maps
        subcategoryById,
        categoryById,

        // status
        loadingContext,
        hasLoadedOnce,
        error,

        // actions
        refreshContext,

        // mutations
        updateSubcategory,
        deleteSubcategory,
    } = useFinances();

    const entity = subcategoryId ? subcategoryById[subcategoryId] : undefined;

    // Local form state
    const [displayName, setDisplayName] = useState('');
    const [hexColor, setHexColor] = useState<string>('#1976d2');
    const [isDirty, setIsDirty] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(params.get('confirmDelete') === '1');
    const [bannerError, setBannerError] = useState<string | null>(null);

    const isValid = useMemo(() => displayName.trim().length > 0, [displayName]);

    // Team members → quick color/label pick
    type Member = { username: string; displayName?: string | null; primaryColorHex?: string | null };
    const members: Member[] = userContextData?.currentTeam?.teamMembers ?? [];
    const memberPalette = useMemo(
        () =>
            members
                .map((m) => ({
                    color: (m.primaryColorHex || '').trim(),
                    label: m.displayName || m.username,
                }))
                .filter((x) => /^#[0-9A-Fa-f]{6}$/i.test(x.color)),
        [members],
    );

    // Initialize exactly once per subcategoryId
    const initializedId = useRef<string | null>(null);
    const baselineRef = useRef<{ name: string; color: string } | null>(null);
    const triedRefreshOnce = useRef(false);

    useEffect(() => {
        let cancelled = false;

        async function ensureInitial() {
            // Already initialized for this id → do nothing (prevents any snap-backs)
            if (initializedId.current === subcategoryId) return;

            // If we don't have data and we never loaded before, try refresh once
            if (!hasLoadedOnce && !entity && !triedRefreshOnce.current) {
                triedRefreshOnce.current = true;
                await refreshContext();
                if (cancelled) return;
            }

            const current = subcategoryById[subcategoryId];
            if (!current) return; // not found; guard will handle UI below

            const name = current.subcategoryDisplayName ?? '';
            const color = current.subcategoryHexColor ?? current.subcategoryEffectiveHexColor ?? '#1976d2';

            // Hydrate local state once
            setDisplayName(name);
            setHexColor(color);
            setIsDirty(false);
            setBannerError(null);

            baselineRef.current = { name, color };
            initializedId.current = subcategoryId;
        }

        if (teamId && subcategoryId) void ensureInitial();
        return () => {
            cancelled = true;
        };
        // deps intentionally minimal so we *only* run on id changes / initial presence
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [teamId, subcategoryId]);

    // Handlers
    const onBack = () => {
        router.push(`/finances/subcategories/all?categoryId=${encodeURIComponent(entity?.categoryId ?? '')}`);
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
        if (!subcategoryId || !isValid) return;
        setSaving(true);
        setBannerError(null);
        try {
            await updateSubcategory(subcategoryId, {
                displayName: displayName.trim(),
                hexColor,
            });
            onBack();
        } catch (e: any) {
            setBannerError(e?.api?.message ?? e?.message ?? tr('Failed to update subcategory'));
        } finally {
            setSaving(false);
        }
    };

    const onDelete = async () => {
        if (!subcategoryId) return;
        setDeleting(true);
        setBannerError(null);
        try {
            await deleteSubcategory(subcategoryId, { forceIfNoTransactions: true });
            onBack();
        } catch (e: any) {
            setBannerError(e?.api?.message ?? e?.message ?? tr('Failed to delete subcategory'));
        } finally {
            setDeleting(false);
        }
    };

    // Guards
    if (!teamId || !subcategoryId) {
        return (
            <Box sx={{ maxWidth: 720, mx: 'auto', p: { xs: 1, md: 3 } }}>
                <Alert severity="error">
                    {tr('Missing')} <code>teamId</code> {tr('or')} <code>subcategoryId</code> {tr('in URL.')}
                </Alert>
            </Box>
        );
    }

    if (loadingContext && !hasLoadedOnce && initializedId.current !== subcategoryId) {
        return (
            <Box sx={{ maxWidth: 720, mx: 'auto', p: { xs: 1, md: 3 } }}>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: 700,
                        mb: 1,
                    }}
                >
                    {tr('Update subcategory')}
                </Typography>
                <LoadingSpinner centered />
            </Box>
        );
    }

    // If we still don't have it after init attempt, consider it missing
    const entityNow = subcategoryById[subcategoryId];
    if (!entityNow && initializedId.current !== subcategoryId) {
        return (
            <Box sx={{ maxWidth: 720, mx: 'auto', p: { xs: 1, md: 3 } }}>
                <Typography
                    variant="body1"
                    sx={{
                        fontWeight: 700,
                        mb: 1,
                    }}
                >
                    {tr('Update subcategory')}
                </Typography>
                <Alert severity="error">{tr('Subcategory not found.')}</Alert>
            </Box>
        );
    }

    const categoryLabel = entityNow ? (categoryById[entityNow.categoryId]?.categoryDisplayName ?? '—') : '—';

    return (
        <FinancesPageShell title={tr('Edit subcategory')} maxWidth={720}>
            {bannerError && <Alert severity="error">{bannerError}</Alert>}
            {error && !bannerError && <Alert severity="error">{String(error)}</Alert>}
            <Card variant="outlined">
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
                                gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) minmax(0, 1fr) 100px' },
                                gap: 2,
                                alignItems: 'start',
                            }}
                        >
                            {/* Category (read-only) */}
                            <TextField
                                label={tr('Category')}
                                value={categoryLabel}
                                fullWidth
                                slotProps={{
                                    input: { readOnly: true },
                                }}
                            />

                            {/* Name */}
                            <TextField
                                label={tr('Name')}
                                placeholder={translate('finances.subcategoryNameExample')}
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
                                slotProps={{
                                    htmlInput: { 'aria-label': tr('Subcategory color') },
                                    inputLabel: { shrink: true },
                                }}
                            />
                        </Box>

                        {/* Team member quick-pick */}
                        {memberPalette.length > 0 && (
                            <Box>
                                <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 1 }}>
                                    {tr('Quick pick from team members')}
                                </Typography>
                                <Box
                                    sx={{
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                                        gap: 1.5,
                                    }}
                                >
                                    {memberPalette.map(({ color, label }) => {
                                        const selected = hexColor.toLowerCase() === color.toLowerCase();
                                        return (
                                            <Button
                                                key={`${color}-${label}`}
                                                variant={selected ? 'contained' : 'outlined'}
                                                onClick={() => {
                                                    setHexColor(color);
                                                    if (!displayName.trim()) setDisplayName(label);
                                                    setIsDirty(true);
                                                }}
                                                sx={{
                                                    justifyContent: 'flex-start',
                                                    textTransform: 'none',
                                                    gap: 1,
                                                    py: 1,
                                                    borderColor: selected ? 'primary.main' : 'divider',
                                                }}
                                            >
                                                <Box
                                                    aria-hidden
                                                    sx={{
                                                        width: 28,
                                                        height: 22,
                                                        borderRadius: 1,
                                                        border: '1px solid',
                                                        borderColor: selected ? 'primary.main' : 'divider',
                                                        bgcolor: color,
                                                        flex: '0 0 28px',
                                                    }}
                                                />
                                                <Typography
                                                    variant="body2"
                                                    noWrap
                                                    sx={{ flex: 1, textTransform: 'none' }}
                                                    title={label}
                                                >
                                                    {label}
                                                </Typography>
                                            </Button>
                                        );
                                    })}
                                </Box>
                            </Box>
                        )}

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
                                title={tr('Delete subcategory?')}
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
