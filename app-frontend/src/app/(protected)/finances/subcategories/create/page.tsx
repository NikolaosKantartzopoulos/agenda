'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMemo, useRef, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Chip, Button, Alert, Box, Paper, Stack, TextField, Typography } from '@mui/material';

import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesSetupPage';
import { useMeContext } from '@/contexts/me-context';
import { useFinances } from '@/app/(protected)/finances/_hooks/useFinances';
import useFinancesError from '@/app/(protected)/finances/_hooks/useFinancesError';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';

import MemberPalette from './_components/MemberPalette';
import { useT } from '@/i18n/I18nProvider';

type Member = { username: string; displayName?: string | null; primaryColorHex?: string | null };

export default function CreateSubcategoryPage() {
    const translate = useT();
    const router = useRouter();
    const params = useSearchParams();
    const { userContextData } = useMeContext();
    const { createSubcategory, categoryById } = useFinances();
    const { uiError, clearError, handleError } = useFinancesError();

    const displayNameFieldError = fieldErrorFor(uiError?.fieldErrors, 'displayName');
    const hasInlineFieldErrors = !!displayNameFieldError;

    const teamId = params.get('teamId') ?? '';
    const categoryId = params.get('categoryId') ?? '';
    const nextUrl = params.get('next') ?? null;

    // form state
    const [displayName, setDisplayName] = useState('');
    const [hexColor, setHexColor] = useState<string>('#1976d2');
    const [ownerUsername, setOwnerUsername] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const isValid = displayName.trim().length > 0;

    // autofocus
    const nameRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        nameRef.current?.focus();
        nameRef.current?.select?.();
    }, []);

    const onBack = () => {
        if (nextUrl) router.replace(nextUrl);
        else router.push(`/finances/subcategories/all?categoryId=${encodeURIComponent(categoryId)}`);
    };

    const onClear = () => {
        setDisplayName('');
        setHexColor('#1976d2');
        setOwnerUsername(null);
        clearError();
    };

    const members: Member[] = userContextData?.currentTeam?.teamMembers ?? [];
    const memberPalette = useMemo(
        () =>
            members
                .map((m) => ({
                    username: m.username,
                    label: m.displayName || m.username,
                    color: (m.primaryColorHex || '').trim(),
                }))
                .filter((x) => /^#[0-9A-Fa-f]{6}$/.test(x.color)),
        [members],
    );

    const onCreate = async () => {
        if (!teamId || !categoryId || !isValid || saving) return;
        setSaving(true);
        clearError();
        try {
            await createSubcategory(categoryId, {
                displayName: displayName.trim(),
                hexColor,
                userUsername: ownerUsername ?? null,
            });
            if (nextUrl) router.replace(nextUrl);
            else router.push(`/finances/subcategories/all?categoryId=${encodeURIComponent(categoryId)}`);
        } catch (e: unknown) {
            handleError(e);
        } finally {
            setSaving(false);
        }
    };

    if (!teamId || !categoryId) {
        return (
            <Box sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
                <Alert severity="error">
                    {tr('Missing')} <code>teamId</code> {tr('or')} <code>categoryId</code> {tr('in URL.')}
                </Alert>
            </Box>
        );
    }

    // Toggle owner selection; apply color and optionally seed display name
    const handleToggleOwner = (username: string, color: string, label: string) => {
        setOwnerUsername((prev) => {
            const next = prev === username ? null : username;
            if (next) {
                setHexColor(color);
                if (!displayName.trim()) setDisplayName(label);
            }
            return next;
        });
    };

    return (
        <FinancesPageShell
            title={tr('New subcategory')}
            subtitle={tr('Optional owner ties future budget entries to that person.')}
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
                onSubmit={(e) => {
                    e.preventDefault();
                    if (isValid && !saving) onCreate();
                }}
                elevation={1}
                sx={{ p: 2 }}
            >
                <Stack spacing={2}>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) minmax(0, 1fr) 100px' },
                            gap: 2,
                            alignItems: 'start',
                        }}
                    >
                        <TextField
                            label={tr('Category')}
                            value={categoryById[categoryId]?.categoryDisplayName ?? ''}
                            fullWidth
                            slotProps={{ input: { readOnly: true } }}
                        />
                        <TextField
                            label={tr('Name')}
                            inputRef={nameRef}
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder={translate('finances.subcategoryMarketExample')}
                            required
                            fullWidth
                            autoFocus
                            error={!!displayNameFieldError}
                            helperText={displayNameFieldError}
                            slotProps={{
                                htmlInput: { style: { textTransform: 'none' } },
                                inputLabel: { sx: { textTransform: 'none' } },
                            }}
                        />

                        <TextField
                            label={tr('Color')}
                            type="color"
                            value={hexColor}
                            onChange={(event) => setHexColor(event.target.value)}
                            sx={{ width: '100%', minWidth: 0 }}
                            slotProps={{
                                htmlInput: { 'aria-label': tr('Subcategory color') },
                                inputLabel: { shrink: true },
                            }}
                        />
                    </Box>
                    {ownerUsername && (
                        <Box>
                            <Chip
                                size="small"
                                variant="outlined"
                                label={tr('Owner: {0}', [
                                    members.find((member) => member.username === ownerUsername)
                                        ?.displayName || ownerUsername,
                                ])}
                                onDelete={() => setOwnerUsername(null)}
                            />
                        </Box>
                    )}

                    {memberPalette.length > 0 && (
                        <MemberPalette
                            items={memberPalette}
                            selectedUsername={ownerUsername}
                            onToggle={handleToggleOwner}
                        />
                    )}

                    {/* Hidden submit so Enter works */}
                    <button type="submit" style={{ display: 'none' }} aria-hidden />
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
                            <Button type="button" color="inherit" disabled={saving} onClick={onClear}>
                                {tr('Clear')}
                            </Button>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
                            <Button
                                type="button"
                                variant="outlined"
                                color="inherit"
                                disabled={saving}
                                onClick={onBack}
                            >
                                {tr('Cancel')}
                            </Button>
                            <Button
                                type="button"
                                variant="contained"
                                disableElevation
                                disabled={!isValid || saving}
                                onClick={onCreate}
                            >
                                {saving ? tr('Saving…') : tr('Create')}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Paper>
        </FinancesPageShell>
    );
}
