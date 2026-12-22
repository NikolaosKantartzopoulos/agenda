'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import toast from 'react-hot-toast';

import { updateFoodEntry } from '../../../_api/health-client';
import { healthKeys } from '../../../_helpers/healthKeys';
import type { FoodEntryDto, UpsertFoodEntryRequest } from '../../../_types/health-types';
import { buildFoodEntryUpdatePrompt, copyTextToClipboard, parseFoodEntryUpdate } from '../_utils/foodEntryImport';
import FoodEntryForm from './FoodEntryForm';

type Props = {
    teamId: string;
    entry: FoodEntryDto;
    onClose: () => void;
};

export default function FoodEntryLlmDialog({ teamId, entry, onClose }: Props) {
    const queryClient = useQueryClient();
    const [json, setJson] = React.useState('');
    const [error, setError] = React.useState<string | null>(null);
    const [draft, setDraft] = React.useState<UpsertFoodEntryRequest | null>(null);
    const titleId = React.useId();

    const updateMutation = useMutation({
        mutationFn: (request: UpsertFoodEntryRequest) => updateFoodEntry(teamId, entry.uuid, request),
        onSuccess: async (updated) => {
            const listKey = healthKeys.foodEntries(teamId);
            const detailKey = healthKeys.foodEntry(teamId, entry.uuid);
            await Promise.all([
                queryClient.cancelQueries({ queryKey: listKey }),
                queryClient.cancelQueries({ queryKey: detailKey, exact: true }),
            ]);
            queryClient.setQueryData(detailKey, updated);
            queryClient.setQueryData<FoodEntryDto[]>(listKey, (entries) =>
                entries?.map((item) => item.uuid === updated.uuid ? updated : item)
            );
            await queryClient.invalidateQueries({ queryKey: listKey });
            toast.success(tr("Food entry updated"));
            onClose();
        },
    });

    const copyDirections = async () => {
        if (await copyTextToClipboard(buildFoodEntryUpdatePrompt(entry))) {
            toast.success(tr("LLM directions copied."));
        } else {
            toast.error(tr("Could not copy directions."));
        }
    };

    const review = () => {
        setError(null);
        try {
            setDraft(parseFoodEntryUpdate(json, entry));
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : tr("Could not read the food entry JSON."));
        }
    };

    return (
        <Dialog
            open
            fullWidth
            maxWidth="sm"
            aria-labelledby={titleId}
            onClose={updateMutation.isPending ? undefined : onClose}
        >
            <DialogTitle id={titleId}>{tr("Manage with LLM")}</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={1.5}>
                    <Typography variant="subtitle2">{entry.emoji} {entry.title}</Typography>
                    {draft ? (
                        <>
                            <Typography variant="body2">{tr("Review and edit the proposed entry before saving.")}</Typography>
                            <FoodEntryForm
                                initialEntry={draft}
                                expandNutritionDetails
                                submitLabel={tr("Save")}
                                saving={updateMutation.isPending}
                                onSubmit={async (request) => { await updateMutation.mutateAsync(request); }}
                            />
                        </>
                    ) : (
                        <>
                            <Typography variant="body2">
                                {tr("Copy the directions, ask the LLM for changes, then paste its JSON response.")}
                            </Typography>
                            <Button
                                startIcon={<ContentCopyOutlinedIcon />}
                                onClick={() => void copyDirections()}
                                sx={{ alignSelf: 'flex-start' }}
                            >
                                {tr("Copy LLM directions")}
                            </Button>
                            <TextField
                                label={tr("Food entry JSON")}
                                multiline
                                minRows={5}
                                maxRows={12}
                                value={json}
                                onChange={(event) => {
                                    setJson(event.target.value);
                                    setError(null);
                                }}
                            />
                            {error && <Alert severity="error">{error}</Alert>}
                        </>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={updateMutation.isPending}>{tr("Cancel")}</Button>
                {draft ? (
                    <Button onClick={() => setDraft(null)} disabled={updateMutation.isPending}>{tr("Edit JSON")}</Button>
                ) : (
                    <Button onClick={review} variant="contained" disabled={!json.trim()}>{tr("Review")}</Button>
                )}
            </DialogActions>
        </Dialog>
    );
}
