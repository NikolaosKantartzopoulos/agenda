'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';

import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    FormControl,
    Paper,
    Stack,
    TextField,
    Typography,
    alpha,
} from '@mui/material';

import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import QueryBuilderIcon from '@mui/icons-material/QueryBuilder';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

import { useMeContext } from '@/contexts/me-context';
import { useTargetsMutations } from '../_hooks/useTargetsMutations';
import type { TargetPeriod } from '../_types/targets-types';
import { useT } from '@/i18n/I18nProvider';

type PeriodOption = 'DAILY' | 'LONG_TERM';

export default function CreateTargetPage() {
    const t = useT();
    const router = useRouter();
    const { userContextData, activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const teamId = activeTeamId ?? undefined;
    const username = userContextData?.currentUser?.username ?? undefined;

    const [description, setDescription] = React.useState('');
    const [emoji, setEmoji] = React.useState('🏆');
    const [period, setPeriod] = React.useState<PeriodOption>('DAILY');

    const [submitting, setSubmitting] = React.useState(false);

    const hasContext = isLoaded && isAuthenticated && !!teamId && !!username;
    const { createTargetMutation, uiError, clearError } = useTargetsMutations(teamId, username);
    const canSubmit =
        hasContext && description.trim().length > 0 && !submitting && !createTargetMutation.isPending;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;

        setSubmitting(true);
        clearError();

        try {
            await createTargetMutation.mutateAsync({
                description: description.trim(),
                period: period as TargetPeriod,
                emoji: emoji?.trim() || '🏆',
            });
            router.push('/targets');
        } catch {
            setSubmitting(false);
        }
    };

    return (
        <Box sx={{ px: { xs: 2, sm: 3 }, py: 6, maxWidth: 700, mx: 'auto' }}>
            {/* Header */}
            <Stack
                direction="row"
                spacing={2}
                sx={{
                    alignItems: "center",
                    mb: 4
                }}>
                <Button
                    onClick={() => router.push('/targets')}
                    sx={{ minWidth: 40, width: 40, height: 40, borderRadius: 2 }}
                    variant="outlined"
                    color="inherit"
                >
                    <ArrowBackIcon fontSize="small" />
                </Button>
                <Typography
                    component="h1"
                    variant="body1"
                    sx={{
                        fontWeight: "800",
                        letterSpacing: "-1px"
                    }}>

                    {tr("Create New Goal")}
                </Typography>
            </Stack>
            {!hasContext && isLoaded && (
                <Alert severity="warning" sx={{ mb: 4, borderRadius: 2 }}>
                    {!isAuthenticated ? tr("Please log in to track goals.") : tr("Please select a team first.")}
                </Alert>
            )}
            {uiError && (
                <Alert severity={uiError.severity} onClose={clearError} sx={{ mb: 4, borderRadius: 2 }}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? ` — ${uiError.description}` : null}
                </Alert>
            )}
            <Stack spacing={4} component="form" onSubmit={handleSubmit}>

                {/* Section 1: The Goal */}
                <Box>
                    <Typography
                        variant="subtitle2"
                        gutterBottom
                        sx={{
                            fontWeight: "700",
                            color: "text.secondary",
                            ml: 1
                        }}>

                        {tr("WHAT ARE YOU TRACKING?")}
                    </Typography>
                    <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <TextField
                                label={tr("Description")}
                                placeholder={t('targets.descriptionExample')}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                fullWidth
                                multiline
                                minRows={2}
                                required
                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                            <TextField
                                label={tr("Emoji")}
                                value={emoji}
                                onChange={(e) => setEmoji(e.target.value)}
                                sx={{ width: { xs: '100%', sm: 100 }, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                                slotProps={{
                                    htmlInput: { maxLength: 4, style: { textAlign: 'center', fontSize: '1.5rem' } }
                                }}
                            />
                        </Stack>
                    </Paper>
                </Box>

                {/* Section 2: Frequency */}
                <Box>
                    <Typography
                        variant="subtitle2"
                        gutterBottom
                        sx={{
                            fontWeight: "700",
                            color: "text.secondary",
                            ml: 1
                        }}>

                        {tr("FREQUENCY")}
                    </Typography>
                    <Stack direction="row" spacing={2}>
                        {[
                            { id: 'DAILY', label: tr("Daily"), icon: <CalendarTodayIcon fontSize="small" />, desc: tr("Repeat every day") },
                            { id: 'LONG_TERM', label: tr("Long Term"), icon: <QueryBuilderIcon fontSize="small" />, desc: tr("Check off once") }
                        ].map((opt) => (
                            <Paper
                                key={opt.id}
                                onClick={() => setPeriod(opt.id as PeriodOption)}
                                elevation={0}
                                sx={{
                                    flex: 1,
                                    p: 2,
                                    cursor: 'pointer',
                                    borderRadius: 3,
                                    border: '2px solid',
                                    borderColor: period === opt.id ? 'primary.main' : 'divider',
                                    bgcolor: period === opt.id ? alpha('#1976d2', 0.04) : 'transparent',
                                    transition: 'all 0.2s ease',
                                    '&:hover': { borderColor: 'primary.light' }
                                }}
                            >
                                <Stack direction="row" spacing={1.5} sx={{
                                    alignItems: "center"
                                }}>
                                    <Box sx={{
                                        color: period === opt.id ? 'primary.main' : 'text.disabled',
                                        display: 'flex'
                                    }}>
                                        {opt.icon}
                                    </Box>
                                    <Box>
                                        <Typography variant="body1" color={period === opt.id ? 'primary.main' : 'text.primary'} sx={{
                                            fontWeight: "700"
                                        }}>
                                            {opt.label}
                                        </Typography>
                                        <Typography variant="caption" sx={{
                                            color: "text.secondary"
                                        }}>
                                            {opt.desc}
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Paper>
                        ))}
                    </Stack>
                </Box>

                {/* Section 3: Visual Preview */}
                <Box>
                    <Typography
                        variant="subtitle2"
                        gutterBottom
                        sx={{
                            fontWeight: "700",
                            color: "text.secondary",
                            ml: 1
                        }}>

                        {tr("PREVIEW")}
                    </Typography>
                    <Card variant="outlined" sx={{ borderRadius: 3, bgcolor: 'background.default', borderStyle: 'dashed' }}>
                        <CardContent>
                            <Stack direction="row" spacing={2} sx={{
                                alignItems: "center"
                            }}>
                                <Typography component="span" variant="body1">{emoji || '🏆'}</Typography>
                                <Box sx={{ flexGrow: 1 }}>
                                    <Typography
                                        variant="body1"
                                        sx={{
                                            fontWeight: "700",
                                            opacity: description ? 1 : 0.3
                                        }}>
                                        {description || tr("Your goal description will appear here...")}
                                    </Typography>
                                    <Chip
                                        label={period === 'DAILY' ? tr("Daily") : tr("Long Term")}
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                        sx={{ height: 20, fontSize: '0.65rem', fontWeight: 700, mt: 0.5 }}
                                    />
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>
                </Box>

                {/* Actions */}
                <Stack direction="row" spacing={2} sx={{
                    pt: 2
                }}>
                    <Button
                        fullWidth
                        size="large"
                        variant="text"
                        color="inherit"
                        onClick={() => router.push('/targets')}
                    >

                        {tr("Cancel")}
                    </Button>
                    <Button
                        fullWidth
                        size="large"
                        type="submit"
                        variant="contained"
                        disabled={!canSubmit}
                        startIcon={
                            submitting || createTargetMutation.isPending ? (
                                <CircularProgress size={20} color="inherit" />
                            ) : (
                                <SaveIcon />
                            )
                        }
                        sx={{ borderRadius: 3, fontWeight: 700, py: 1.5, boxShadow: 3 }}
                    >
                        {submitting ? tr("Creating...") : tr("Create Target")}
                    </Button>
                </Stack>
            </Stack>
        </Box>
    );
}
