'use client';

import DateTimeField from '@/components/DateTimeField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import Link from 'next/link';
import {useRouter, useSearchParams} from 'next/navigation';

import {
    Alert,
    Box,
    Button,
    Card,
    CardActions,
    CardContent,
    Grid,
    Snackbar,
    Stack,
    TextField,
    Typography,
    useMediaQuery,
} from '@mui/material';
import {useTheme} from '@mui/material/styles';

import {deleteSeason, getSeasonByName, getSeasonsCapabilities, updateSeason} from '../_api/seasonal-produce-api';
import type {FruitsAndVegetablesSeasonDto} from '../_types/seasonal-produce-types';
import { useT } from '@/i18n/I18nProvider';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';

/* Helpers */

function toLocalInputValue(iso: string) {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const mi = pad(d.getMinutes());
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

function fromLocalInputValue(v: string) {
    const d = new Date(v); // interpret local time
    return d.toISOString(); // backend TIMESTAMPTZ accepts ISO
}

/* Page */

export default function UpdateSeasonalProducePage() {
    const t = useT();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const router = useRouter();
    const params = useSearchParams();
    const name = params.get('name') ?? '';

    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [notFound, setNotFound] = React.useState(false);
    const [saving, setSaving] = React.useState(false);
    const [deleting, setDeleting] = React.useState(false);
    const [deleteOpen, setDeleteOpen] = React.useState(false);
    const [snack, setSnack] = React.useState<string | null>(null);

    const [entity, setEntity] = React.useState<FruitsAndVegetablesSeasonDto | null>(null);

    // Editable state
    const [nameGr, setNameGr] = React.useState('');
    const [emoji, setEmoji] = React.useState<string>('');
    const [startLocal, setStartLocal] = React.useState('');
    const [endLocal, setEndLocal] = React.useState('');

    React.useEffect(() => {
        if (!name) {
            setError(tr("Missing ?name parameter"));
            setLoading(false);
            return;
        }
        (async () => {
            try {
                setLoading(true);
                setError(null);
                setNotFound(false);
                const capabilities = await getSeasonsCapabilities();
                if (!capabilities.canManage) {
                    router.replace('/info/seasonal-produce');
                    return;
                }
                const data = await getSeasonByName(name);
                if (!data || !data.name) {
                    setNotFound(true);
                    return;
                }
                setEntity(data);
                setNameGr(data.nameGr ?? '');
                setEmoji(data.emoji ?? '');
                setStartLocal(toLocalInputValue(data.seasonStartDate));
                setEndLocal(toLocalInputValue(data.seasonEndDate));
            } catch (e: any) {
                if (e?.message?.includes('404')) setNotFound(true);
                else setError(e?.message ?? tr("Failed to load e."));
            } finally {
                setLoading(false);
            }
        })();
    }, [name, router]);

    async function handleSave() {
        if (!entity) return;
        try {
            setSaving(true);
            setError(null);

            const seasonStartDate = fromLocalInputValue(startLocal);
            const seasonEndDate = fromLocalInputValue(endLocal);

            if (new Date(seasonEndDate) < new Date(seasonStartDate)) {
                setError(tr("End date must be after start date."));
                setSaving(false);
                return;
            }

            await updateSeason(entity.name, {
                nameGr: nameGr.trim(),
                emoji: emoji?.trim() || null,
                seasonStartDate,
                seasonEndDate,
            });

            setSnack(tr("Saved successfully."));
            const fresh = await getSeasonByName(entity.name);
            setEntity(fresh);
            setNameGr(fresh.nameGr ?? '');
            setEmoji(fresh.emoji ?? '');
            setStartLocal(toLocalInputValue(fresh.seasonStartDate));
            setEndLocal(toLocalInputValue(fresh.seasonEndDate));
        } catch (e: any) {
            setError(e?.message ?? tr("Save failed."));
        } finally {
            setSaving(false);
        }
    }

    function handleDelete() {
        if (!entity) return;
        setDeleteOpen(true);
    }

    async function confirmDelete() {
        if (!entity) return;
        try {
            setDeleting(true);
            setError(null);
            await deleteSeason(entity.name);
            setDeleteOpen(false);
            setSnack('Deleted.');
            router.push('/info/seasonal-produce');
        } catch (e: any) {
            setError(e?.message ?? tr("Delete failed."));
        } finally {
            setDeleting(false);
        }
    }

    if (loading) {
        return <LoadingSpinner centered sx={{ minHeight: 240 }} />;
    }

    if (notFound) {
        return (
            <Box sx={{p: {xs: 1.5, sm: 2}}}>
                <Alert severity="warning" sx={{mb: 2}}>
                    {tr("No entry found with name \"{0}\".", [name])}
                </Alert>
                <Button component={Link} href="/info/seasonal-produce" variant="outlined">

                    {tr("Back to list")}
                </Button>
            </Box>
        );
    }

    return (
        <Box sx={{p: {xs: 1.5, sm: 2}, maxWidth: 880, mx: 'auto'}}>
            <Stack
                direction="row"
                sx={{
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    mb: isMobile ? 1 : 1.5
                }}>
                <Typography variant={isMobile ? 'h6' : 'h5'} sx={{
                    fontWeight: 700
                }}>
                    {entity?.emoji ? `${entity.emoji} ` : ''}{entity?.nameGr ?? '—'}
                </Typography>
                <Button component={Link} href="/info/seasonal-produce" size="small" variant="text">
                    ← {isMobile ? tr("Back") : tr("Back to list")}
                </Button>
            </Stack>
            {error && (
                <Alert severity="error" sx={{mb: 2}}>
                    {error}
                </Alert>
            )}
            <Card variant="outlined">
                <CardContent sx={{p: {xs: 1.25, sm: 2}}}>
                    {/* New Grid API: use `size` for breakpoints */}
                    <Grid container spacing={isMobile ? 1.5 : 2}>
                        <Grid size={{xs: 12, sm: 6}}>
                            <TextField
                                label={tr("English name (PK)")}
                                value={entity?.name ?? ''}
                                disabled
                                fullWidth
                                size="small"
                                slotProps={{
                                    input: {readOnly: true}
                                }}
                            />
                        </Grid>

                        <Grid size={{xs: 12, sm: 6}}>
                            <TextField
                                label={tr("Greek name")}
                                value={nameGr}
                                onChange={(e) => setNameGr(e.target.value)}
                                fullWidth
                                size="small"
                                required
                                slotProps={{
                                    htmlInput: {maxLength: 100}
                                }}
                            />
                        </Grid>

                        <Grid size={{xs: 12, sm: 6}}>
                            <TextField
                                label={tr("Emoji")}
                                value={emoji}
                                onChange={(e) => setEmoji(e.target.value)}
                                placeholder={t('seasonalProduce.emojiExample')}
                                fullWidth
                                size="small"
                                slotProps={{
                                    htmlInput: {maxLength: 10}
                                }}
                            />
                        </Grid>

                        <Grid size={{xs: 12, sm: 6}}/>

                        <Grid size={{xs: 12, sm: 6}}>
                            <DateTimeField
                                label={tr("Season start")}
                                type="datetime-local"
                                value={startLocal}
                                onValueChange={setStartLocal}
                                fullWidth
                                size="small"
                            />
                        </Grid>

                        <Grid size={{xs: 12, sm: 6}}>
                            <DateTimeField
                                label={tr("Season end")}
                                type="datetime-local"
                                value={endLocal}
                                onValueChange={setEndLocal}
                                fullWidth
                                size="small"
                            />
                        </Grid>

                        {/*<Grid size={{xs: 12, sm: 6}}>*/}
                        {/*    <TextField*/}
                        {/*        label="Created at"*/}
                        {/*        value={entity?.createdAt ? new Date(entity.createdAt).toLocaleString() : ''}*/}
                        {/*        InputProps={{readOnly: true}}*/}
                        {/*        disabled*/}
                        {/*        fullWidth*/}
                        {/*        size="small"*/}
                        {/*    />*/}
                        {/*</Grid>*/}

                        {/*<Grid size={{xs: 12, sm: 6}}>*/}
                        {/*    <TextField*/}
                        {/*        label="Updated at"*/}
                        {/*        value={entity?.updatedAt ? new Date(entity.updatedAt).toLocaleString() : ''}*/}
                        {/*        InputProps={{readOnly: true}}*/}
                        {/*        disabled*/}
                        {/*        fullWidth*/}
                        {/*        size="small"*/}
                        {/*    />*/}
                        {/*</Grid>*/}
                    </Grid>
                </CardContent>

                <CardActions
                    sx={{
                        px: {xs: 1.25, sm: 2},
                        pb: {xs: 1.25, sm: 2},
                        pt: 0,
                        display: 'flex',
                        flexDirection: isMobile ? 'column' : 'row',
                        gap: isMobile ? 1 : 0,
                        justifyContent: isMobile ? 'stretch' : 'space-between',
                        alignItems: isMobile ? 'stretch' : 'center',
                    }}
                >
                    <Stack direction={isMobile ? 'column' : 'row'} spacing={isMobile ? 1 : 1}
                           sx={{width: isMobile ? '100%' : 'auto'}}>
                        <Button
                            variant="contained"
                            onClick={handleSave}
                            disabled={saving || deleting}
                            fullWidth={isMobile}
                        >
                            {saving ? tr("Saving…") : tr("Save")}
                        </Button>
                        <Button
                            variant={isMobile ? 'outlined' : 'text'}
                            component={Link}
                            href="/info/seasonal-produce"
                            disabled={saving || deleting}
                            fullWidth={isMobile}
                        >

                            {tr("Cancel")}
                        </Button>
                        <Button
                            variant={isMobile ? 'outlined' : 'text'}
                            color="error"
                            onClick={handleDelete}
                            disabled={saving || deleting}
                            fullWidth={isMobile}
                            sx={{m: 0}}
                        >
                            {deleting ? tr("Deleting…") : tr("Delete")}
                        </Button>
                    </Stack>
                </CardActions>
            </Card>
            <Snackbar
                open={!!snack}
                autoHideDuration={2500}
                onClose={() => setSnack(null)}
                message={snack ?? ''}
                anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            />
            <ConfirmDialog
                open={deleteOpen}
                title={tr("Delete produce?")}
                body={
                    entity
                        ? tr("Delete \"{0}\"? This cannot be undone.", [entity.name])
                        : tr("This cannot be undone.")
                }
                loading={deleting}
                onCancel={() => {
                    if (!deleting) setDeleteOpen(false);
                }}
                onConfirm={() => void confirmDelete()}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}
