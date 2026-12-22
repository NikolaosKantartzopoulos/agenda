'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';

import type { FoodEntryNutritionDetails, UpsertFoodEntryRequest } from '../../../_types/health-types';
import { nutritionDetailFields } from '../_utils/foodEntryImport';

type FormState = {
    title: string;
    emoji: string;
    kcal: string;
    protein: string;
    carbs: string;
    fat: string;
    fiber: string;
    details: Partial<Record<keyof FoodEntryNutritionDetails, string>>;
    notes: string;
};

const DEFAULT_FOOD_EMOJI = '🍽️';

function emptyForm(): FormState {
    return {
        title: '',
        emoji: DEFAULT_FOOD_EMOJI,
        kcal: '',
        protein: '',
        carbs: '',
        fat: '',
        fiber: '',
        details: {},
        notes: '',
    };
}

function formFromEntry(entry: UpsertFoodEntryRequest): FormState {
    return {
        title: entry.title,
        emoji: entry.emoji,
        kcal: String(entry.body.kcal),
        protein: String(entry.body.protein),
        carbs: String(entry.body.carbs),
        fat: String(entry.body.fat),
        fiber: String(entry.body.fiber),
        details: Object.fromEntries(nutritionDetailFields.map(({ key }) => [key, String(entry.body.details?.[key] ?? '')])),
        notes: entry.notes ?? '',
    };
}

function numericValue(value: string): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) {
        throw new Error(tr("Macro values must be zero or greater."));
    }
    return parsed;
}

function formToRequest(form: FormState): UpsertFoodEntryRequest {
    if (!form.title.trim() || !form.emoji.trim()) {
        throw new Error(tr("Title and emoji are required."));
    }
    if (form.notes.length > 512) {
        throw new Error(tr("Notes must be 512 characters or fewer."));
    }
    const details: FoodEntryNutritionDetails = {};
    for (const { key } of nutritionDetailFields) {
        const value = form.details[key]?.trim();
        details[key] = value ? numericValue(value) : null;
    }
    return {
        title: form.title.trim(),
        emoji: form.emoji.trim(),
        notes: form.notes.trim() || null,
        body: {
            kcal: numericValue(form.kcal),
            protein: numericValue(form.protein),
            carbs: numericValue(form.carbs),
            fat: numericValue(form.fat),
            fiber: numericValue(form.fiber),
            details,
        },
    };
}

type Props = {
    initialEntry?: UpsertFoodEntryRequest | null;
    expandNutritionDetails?: boolean;
    submitLabel: string;
    saving?: boolean;
    onSubmit: (request: UpsertFoodEntryRequest) => Promise<void>;
};

const compactFieldSlotProps = {
    input: {
        sx: {
            height: 40,
            '& input': {
                py: 0.75,
            },
        },
    },
    inputLabel: {
        sx: {
            transform: 'translate(14px, 9px) scale(1)',
            '&.MuiInputLabel-shrink': {
                transform: 'translate(14px, -9px) scale(0.75)',
            },
        },
    },
} as const;

function compactNumberInputProps() {
    return {
        inputMode: 'decimal' as const,
        min: 0,
        step: 'any',
    };
}

export default function FoodEntryForm({
    initialEntry = null,
    expandNutritionDetails,
    submitLabel,
    saving = false,
    onSubmit,
}: Props) {
    const [form, setForm] = React.useState<FormState>(() =>
        initialEntry ? formFromEntry(initialEntry) : emptyForm()
    );
    const [formError, setFormError] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (initialEntry) {
            setForm(formFromEntry(initialEntry));
        }
    }, [initialEntry]);

    const save = async () => {
        setFormError(null);
        try {
            await onSubmit(formToRequest(form));
        } catch (e: unknown) {
            setFormError(e instanceof Error ? e.message : tr("Could not save food entry."));
        }
    };

    return (
        <Stack spacing={1.25}>
            {formError ? <Alert severity="error">{formError}</Alert> : null}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '96px minmax(0, 1fr)' },
                    gap: 1,
                }}
            >
                <TextField
                    label={tr("🍽️ Emoji")}
                    placeholder="🍎"
                    value={form.emoji}
                    onChange={(e) => setForm({ ...form, emoji: e.target.value })}
                    slotProps={compactFieldSlotProps}
                />
                <TextField
                    label={tr("🏷️ Title")}
                    placeholder={tr("🍎 Apple")}
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    slotProps={compactFieldSlotProps}
                />
            </Box>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                    gap: 1,
                }}
            >
                <TextField
                    label={tr("🔥 Kcal")}
                    placeholder="🔥 95"
                    type="number"
                    value={form.kcal}
                    onChange={(e) => setForm({ ...form, kcal: e.target.value })}
                    slotProps={{
                        ...compactFieldSlotProps,
                        htmlInput: compactNumberInputProps(),
                    }}
                />
                <TextField
                    label={tr("🌾 Fiber")}
                    placeholder="🌾 4.4"
                    type="number"
                    value={form.fiber}
                    onChange={(e) => setForm({ ...form, fiber: e.target.value })}
                    slotProps={{
                        ...compactFieldSlotProps,
                        htmlInput: compactNumberInputProps(),
                    }}
                />
            </Box>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
                    gap: 1,
                }}
            >
                <TextField
                    label={tr("🍞 Carbs")}
                    placeholder="🍞 25"
                    type="number"
                    value={form.carbs}
                    onChange={(e) => setForm({ ...form, carbs: e.target.value })}
                    slotProps={{
                        ...compactFieldSlotProps,
                        htmlInput: compactNumberInputProps(),
                    }}
                />
                <TextField
                    label={tr("🥩 Protein")}
                    placeholder="🥩 0.5"
                    type="number"
                    value={form.protein}
                    onChange={(e) => setForm({ ...form, protein: e.target.value })}
                    slotProps={{
                        ...compactFieldSlotProps,
                        htmlInput: compactNumberInputProps(),
                    }}
                />
                <TextField
                    label={tr("🥑 Fat")}
                    placeholder="🥑 0.3"
                    type="number"
                    value={form.fat}
                    onChange={(e) => setForm({ ...form, fat: e.target.value })}
                    slotProps={{
                        ...compactFieldSlotProps,
                        htmlInput: compactNumberInputProps(),
                    }}
                />
            </Box>
            <Box component="details" open={expandNutritionDetails}>
                <Typography component="summary" variant="subtitle2" sx={{ cursor: 'pointer' }}>
                    {tr("Additional nutrition per serving")}
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' }, gap: 1, mt: 1.25 }}>
                    {nutritionDetailFields.map(({ key, label }) => (
                        <TextField
                            key={key}
                            label={label()}
                            type="number"
                            value={form.details[key] ?? ''}
                            onChange={(event) => {
                                const value = event.target.value;
                                setForm((current) => ({ ...current, details: { ...current.details, [key]: value } }));
                            }}
                            slotProps={{ ...compactFieldSlotProps, htmlInput: compactNumberInputProps() }}
                        />
                    ))}
                </Box>
            </Box>
            <TextField
                label={tr("📝 Notes")}
                placeholder={tr("📝 Per serving, brand, cooking method...")}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                multiline
                minRows={2}
                maxRows={5}
                slotProps={{
                    htmlInput: {
                        maxLength: 512,
                    },
                    input: {
                        sx: {
                            fontSize: '0.9rem',
                            '& textarea': {
                                py: 0.75,
                            },
                        },
                    },
                }}
                helperText={`${form.notes.length}/512`}
                fullWidth
            />
            <Button
                variant="contained"
                startIcon={initialEntry ? <SaveOutlinedIcon /> : <AddIcon />}
                onClick={() => void save()}
                disabled={saving}
                sx={{ alignSelf: 'flex-start' }}
            >
                {submitLabel}
            </Button>
        </Stack>
    );
}
