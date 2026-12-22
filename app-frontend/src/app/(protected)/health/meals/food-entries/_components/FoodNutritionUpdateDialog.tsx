'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import toast from 'react-hot-toast';

import { fillFoodEntryNutrition } from '../../../_api/health-client';
import { healthKeys } from '../../../_helpers/healthKeys';
import type { FoodEntryDto, TeamId } from '../../../_types/health-types';
import {
    buildNutritionUpdatePrompt,
    copyTextToClipboard,
    nutritionDetailFields,
    previewNutritionUpdates,
} from '../_utils/foodEntryImport';

export default function FoodNutritionUpdateDialog({
    teamId,
    entries,
    onClose,
}: {
    teamId: TeamId;
    entries: FoodEntryDto[];
    onClose: () => void;
}) {
    const queryClient = useQueryClient();
    const [json, setJson] = React.useState('');
    const [preview, setPreview] = React.useState<ReturnType<typeof previewNutritionUpdates> | null>(null);
    const [error, setError] = React.useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: (updates: NonNullable<typeof preview>) =>
            fillFoodEntryNutrition(teamId, updates.map(({ uuid, details }) => ({ uuid, details }))),
        onSuccess: (count, updates) => {
            void Promise.all([
                queryClient.invalidateQueries({ queryKey: healthKeys.foodEntries(teamId) }),
                ...updates.map(({ uuid }) => queryClient.invalidateQueries({ queryKey: healthKeys.foodEntry(teamId, uuid) })),
            ]);
            toast.success(tr("Food entries updated: {0}", [count]));
            onClose();
        },
        onError: (cause) => setError(cause.message),
    });

    const review = () => {
        setError(null);
        try {
            setPreview(previewNutritionUpdates(json, entries));
        } catch (cause) {
            setPreview(null);
            setError(cause instanceof Error ? cause.message : tr("Could not import food entries."));
        }
    };

    return (
        <Dialog open onClose={mutation.isPending ? undefined : onClose} fullWidth maxWidth="md">
            <DialogTitle>{tr("Fill missing nutrition with an LLM")}</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={1.5}>
                    <Typography variant="body2">
                        {tr("Copy the LLM directions for the {0} matching food entries. Paste the result to review the fields that will be filled.", [entries.length])}
                    </Typography>
                    <Button
                        variant="outlined"
                        startIcon={<ContentCopyOutlinedIcon />}
                        sx={{ alignSelf: 'flex-start' }}
                        disabled={mutation.isPending}
                        onClick={async () => {
                            const copied = await copyTextToClipboard(buildNutritionUpdatePrompt(entries));
                            (copied ? toast.success : toast.error)(
                                copied ? tr("LLM directions copied.") : tr("Could not copy directions."),
                            );
                        }}
                    >
                        {tr("Copy LLM directions")}
                    </Button>
                    <TextField
                        label={tr("Food nutrition update JSON")}
                        value={json}
                        disabled={mutation.isPending}
                        multiline
                        minRows={5}
                        maxRows={12}
                        onChange={(event) => {
                            setJson(event.target.value);
                            setPreview(null);
                            setError(null);
                        }}
                        slotProps={{ input: { sx: { fontFamily: 'monospace' } } }}
                    />
                    {error && <Alert severity="error">{error}</Alert>}
                    {preview?.length === 0 && <Alert severity="info">{tr("No missing nutrition values to fill.")}</Alert>}
                    {preview?.map(({ uuid, title, details }) => (
                        <Box key={uuid} sx={{ borderTop: 1, borderColor: 'divider', pt: 1 }}>
                            <Typography variant="subtitle2">{title}</Typography>
                            {nutritionDetailFields.map(({ key, label }) => details[key] != null && (
                                <Typography key={key} variant="caption" sx={{ display: 'block' }}>
                                    {label()} · {details[key]}
                                </Typography>
                            ))}
                        </Box>
                    ))}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ flexWrap: 'wrap' }}>
                <Button onClick={onClose} disabled={mutation.isPending}>{tr("Close")}</Button>
                <Button onClick={review} disabled={!json.trim() || mutation.isPending}>
                    {tr("Review nutrition updates")}
                </Button>
                <Button
                    variant="contained"
                    loading={mutation.isPending}
                    disabled={!preview?.length}
                    onClick={() => {
                        if (preview?.length) mutation.mutate(preview);
                    }}
                >
                    {tr("Fill missing values")}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
