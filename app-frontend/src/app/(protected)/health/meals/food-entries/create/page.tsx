'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import ContentPasteOutlinedIcon from '@mui/icons-material/ContentPasteOutlined';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import LoadingSpinner from '@/components/LoadingSpinner';
import { useMeContext } from '@/contexts/me-context';
import { createFoodEntry, listFoodEntries } from '../../../_api/health-client';
import { healthKeys } from '../../../_helpers/healthKeys';
import type { UpsertFoodEntryRequest } from '../../../_types/health-types';
import FoodEntryForm from '../_components/FoodEntryForm';
import { buildFoodEntryLlmPrompt, copyTextToClipboard, parseFoodEntriesJson } from '../_utils/foodEntryImport';

export default function CreateFoodEntryPage() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { isLoaded, isAuthenticated, activeTeamId } = useMeContext();
    const [llmDialogOpen, setLlmDialogOpen] = React.useState(false);
    const importInputRef = React.useRef<HTMLInputElement>(null);

    const createMutation = useMutation({
        mutationFn: (request: UpsertFoodEntryRequest) => createFoodEntry(activeTeamId ?? '', request),
        onSuccess: async () => {
            if (activeTeamId) {
                await queryClient.fetchQuery({
                    queryKey: healthKeys.foodEntries(activeTeamId),
                    queryFn: () => listFoodEntries(activeTeamId),
                    staleTime: 0,
                });
            }
            toast.success(tr("Food entry created"));
            router.push('/health/meals/food-entries/manage');
        },
    });

    const bulkCreateMutation = useMutation({
        mutationFn: async (requests: UpsertFoodEntryRequest[]) => {
            for (const request of requests) {
                await createFoodEntry(activeTeamId ?? '', request);
            }
            return requests.length;
        },
        onSuccess: async (count) => {
            if (activeTeamId) {
                await queryClient.fetchQuery({
                    queryKey: healthKeys.foodEntries(activeTeamId),
                    queryFn: () => listFoodEntries(activeTeamId),
                    staleTime: 0,
                });
            }
            toast.success(count === 1 ? tr("Food entry created") : tr("{0} food entries created", [count]));
            router.push('/health/meals/food-entries/manage');
        },
    });

    if (!isLoaded) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3 }}>
                    <Typography>{tr("Sign in with an active team to create food entries.")}</Typography>
                </Paper>
            </Box>
        );
    }

    return (
        <Box sx={{ maxWidth: 1100, mx: 'auto', p: { xs: 1.5, sm: 2 } }}>
            <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="h6">{tr("Create food entry")}</Typography>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <Button
                            variant="outlined"
                            startIcon={<FileUploadOutlinedIcon />}
                            disabled={bulkCreateMutation.isPending}
                            onClick={() => importInputRef.current?.click()}
                        >

                            {tr("Import")}
                        </Button>
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => router.push('/health/meals/food-entries/manage')}
                        >

                            {tr("Back to food entries")}
                        </Button>
                        <input
                            ref={importInputRef}
                            type="file"
                            accept="application/json,.json"
                            hidden
                            onChange={(event) => {
                                const file = event.target.files?.[0];
                                event.target.value = '';
                                if (!file) return;
                                void (async () => {
                                    try {
                                        const requests = parseFoodEntriesJson(await file.text());
                                        if (requests.length === 0) {
                                            throw new Error(tr("The file does not contain any food entries."));
                                        }
                                        await bulkCreateMutation.mutateAsync(requests);
                                    } catch (e: unknown) {
                                        toast.error(
                                            e instanceof Error ? e.message : tr("Could not import food entries.")
                                        );
                                    }
                                })();
                            }}
                        />
                    </Stack>
                </Stack>
                <FoodEntryForm
                    expandNutritionDetails
                    submitLabel={tr("Create")}
                    saving={createMutation.isPending}
                    onSubmit={async (request) => {
                        await createMutation.mutateAsync(request);
                    }}
                />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between' }}>
                    <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                            {tr("Add from LLM JSON")}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            {tr("Copy directions, paste the returned JSON, and create one or more food entries.")}
                        </Typography>
                    </Box>
                    <Button
                        variant="outlined"
                        startIcon={<AutoFixHighOutlinedIcon />}
                        onClick={() => setLlmDialogOpen(true)}
                    >
                        {tr("Open LLM helper")}
                    </Button>
                </Stack>
                <FoodEntryLlmDialog
                    open={llmDialogOpen}
                    loading={bulkCreateMutation.isPending}
                    onClose={() => setLlmDialogOpen(false)}
                    onCreate={async (requests) => {
                        await bulkCreateMutation.mutateAsync(requests);
                    }}
                />
            </Stack>
        </Box>
    );
}

function FoodEntryLlmDialog({
    open,
    loading,
    onClose,
    onCreate,
}: {
    open: boolean;
    loading: boolean;
    onClose: () => void;
    onCreate: (requests: UpsertFoodEntryRequest[]) => Promise<void>;
}) {
    const [requestText, setRequestText] = React.useState('');
    const [statusMessage, setStatusMessage] = React.useState<string | null>(null);
    const [copied, setCopied] = React.useState(false);
    const promptText = React.useMemo(() => buildFoodEntryLlmPrompt(), []);

    React.useEffect(() => {
        if (!open) return;
        setRequestText('');
        setStatusMessage(null);
        setCopied(false);
    }, [open]);

    React.useEffect(() => {
        if (!copied) return;
        const timer = window.setTimeout(() => setCopied(false), 2000);
        return () => window.clearTimeout(timer);
    }, [copied]);

    const handleCopyPrompt = React.useCallback(async () => {
        const ok = await copyTextToClipboard(promptText);
        setCopied(ok);
        setStatusMessage(ok ? tr("LLM directions copied.") : tr("Could not copy directions."));
    }, [promptText]);

    const handlePasteJson = React.useCallback(async () => {
        try {
            const text = await navigator.clipboard.readText();
            setRequestText(text);
            setStatusMessage(tr("Food JSON pasted."));
        } catch {
            setStatusMessage(tr("Could not read clipboard. Paste into the text field."));
        }
    }, []);

    const handleCreate = React.useCallback(async () => {
        setStatusMessage(null);
        try {
            const requests = parseFoodEntriesJson(requestText);
            if (requests.length === 0) {
                throw new Error(tr("Add at least one food entry."));
            }
            await onCreate(requests);
        } catch (e: unknown) {
            setStatusMessage(e instanceof Error ? e.message : tr("Could not create food entries from JSON."));
        }
    }, [onCreate, requestText]);

    return (
        <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="md">
            <DialogTitle
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    pr: 1,
                }}
            >
                <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>

                        {tr("Create FoodEntry from LLM JSON")}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>

                        {tr("Ask for one or more food entries, then paste the returned JSON here.")}
                    </Typography>
                </Box>
                <IconButton aria-label={tr("Close")} onClick={onClose} disabled={loading}>
                    <CloseOutlinedIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2}>
                    <Alert severity="info">
                        <Stack spacing={0.5}>
                            <Typography variant="body2">
                                <strong>1.</strong>  {tr("Copy the directions and paste them into the LLM with your food details.")}
                            </Typography>
                            <Typography variant="body2">
                                <strong>2.</strong>  {tr("Paste the returned JSON below.")}
                            </Typography>
                            <Typography variant="body2">
                                <strong>3.</strong>  {tr("Create the FoodEntry items from that JSON.")}
                            </Typography>
                        </Stack>
                    </Alert>

                    <Box>
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<ContentCopyOutlinedIcon />}
                            onClick={() => void handleCopyPrompt()}
                        >
                            {copied ? tr("Copied") : tr("Copy LLM directions")}
                        </Button>
                        <Box
                            component="pre"
                            sx={{
                                whiteSpace: 'pre-wrap',
                                overflow: 'auto',
                                maxHeight: 240,
                                mt: 1,
                                p: 1.25,
                                border: 1,
                                borderColor: 'divider',
                                borderRadius: 1,
                                bgcolor: 'background.default',
                                fontSize: '0.75rem',
                            }}
                        >
                            {promptText}
                        </Box>
                    </Box>

                    <TextField
                        value={requestText}
                        onChange={(e) => setRequestText(e.target.value)}
                        label={tr("FoodEntry JSON or array from LLM")}
                        placeholder='[{"title":"Greek yogurt","emoji":"🥣","notes":"Per 200g serving","body":{"kcal":222,"protein":18,"carbs":8,"fat":11,"fiber":0,"details":{"totalSugarsGrams":null,"sodiumMilligrams":null}}}]'
                        minRows={8}
                        multiline
                        fullWidth
                        disabled={loading}
                        slotProps={{
                            input: {
                                sx: {
                                    fontFamily: 'monospace',
                                    fontSize: '0.8rem',
                                },
                            },
                        }}
                    />

                    {statusMessage ? (
                        <Alert severity={statusMessage.includes('Could') || statusMessage.includes('must') || statusMessage.includes('required') ? 'warning' : 'info'}>
                            {statusMessage}
                        </Alert>
                    ) : null}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button
                    variant="outlined"
                    startIcon={<ContentPasteOutlinedIcon />}
                    onClick={() => void handlePasteJson()}
                    disabled={loading}
                >

                    {tr("Paste JSON")}
                </Button>
                <Box sx={{ flex: 1 }} />
                <Button onClick={onClose} disabled={loading}>

                    {tr("Close")}
                </Button>
                <Button
                    variant="contained"
                    onClick={() => void handleCreate()}
                    disabled={loading || !requestText.trim()}
                >
                    {loading ? tr("Creating…") : tr("Create FoodEntries")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
