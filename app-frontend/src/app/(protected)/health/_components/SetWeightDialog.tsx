'use client';

import { useState, type FormEvent } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { translate as tr } from '@/i18n/translate';
import { getDailyLog, updateDailyLog } from '../_api/health-client';
import { healthKeys } from '../_helpers/healthKeys';
import { invalidateHealthDailyLogCache } from '../_helpers/invalidateHealthCache';
import { formatDisplayDate } from '../_utils/dateHelpers';
import { emptyNutrition } from '../_utils/healthLogLlm';
import { healthActions } from '../_utils/healthUiLabels';
import { persistDailyLog } from '../new/_utils/upsertDailyLog';

type Props = {
    teamId: string;
    username: string;
    logDate: string;
    weight: number | null | undefined;
    allowCreate?: boolean;
    onClose: () => void;
};

export default function SetWeightDialog({ teamId, username, logDate, weight, allowCreate = false, onClose }: Props) {
    const queryClient = useQueryClient();
    const [input, setInput] = useState(weight != null && Number.isFinite(weight) ? String(weight) : '');
    const [inputError, setInputError] = useState<string | null>(null);
    const queryKey = healthKeys.dailyLog(teamId, username, logDate);
    const saveWeight = useMutation({
        scope: { id: JSON.stringify(queryKey) },
        mutationFn: async (nextWeight: number | null) => {
            if (allowCreate) {
                return persistDailyLog(teamId, username, logDate, (current) => ({
                    ...(current ?? { logDate, nutrition: emptyNutrition() }),
                    weight: nextWeight,
                }));
            }
            const current = await getDailyLog(teamId, username, logDate);
            return updateDailyLog(teamId, username, logDate, { ...current, weight: nextWeight });
        },
        onSuccess: async (saved, nextWeight) => {
            queryClient.setQueriesData({ queryKey }, saved);
            toast.success(nextWeight == null ? tr("Weight cleared") : tr("Weight saved"));
            onClose();
            await invalidateHealthDailyLogCache(queryClient, teamId, username, logDate);
        },
        onError: (error: unknown) => {
            toast.error(error instanceof Error ? error.message : tr("Could not save weight"));
        },
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (saveWeight.isPending) return;

        const trimmed = input.trim();
        if (trimmed === '') {
            if (!allowCreate) saveWeight.mutate(null);
            return;
        }

        const parsed = Number(trimmed.replace(',', '.'));
        if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 999.9) {
            setInputError(tr("Enter a weight in kg (up to 999.9), or leave blank to clear."));
            return;
        }

        saveWeight.mutate(Math.round(parsed * 10) / 10);
    }

    return (
        <Dialog open onClose={() => !saveWeight.isPending && onClose()}>
            <DialogTitle>{healthActions.setWeightTitle}</DialogTitle>
            <Box component="form" onSubmit={handleSubmit}>
                <DialogContent>
                    <Typography variant="body2" sx={{ mb: 1.5 }}>
                        {tr("Weight for")} {formatDisplayDate(logDate)}{' '}
                        {allowCreate ? tr("(kg).") : tr("(kg). Leave blank to clear.")}
                    </Typography>
                    <TextField
                        autoFocus
                        size="small"
                        label={tr("kg")}
                        value={input}
                        onChange={(event) => {
                            setInput(event.target.value);
                            setInputError(null);
                        }}
                        error={Boolean(inputError)}
                        helperText={inputError}
                        disabled={saveWeight.isPending}
                        fullWidth
                        slotProps={{ htmlInput: { inputMode: 'decimal' } }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose} disabled={saveWeight.isPending}>{tr("Cancel")}</Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={saveWeight.isPending || (allowCreate && input.trim() === '')}
                    >
                        {saveWeight.isPending ? tr("Saving…") : tr("Save")}
                    </Button>
                </DialogActions>
            </Box>
        </Dialog>
    );
}
