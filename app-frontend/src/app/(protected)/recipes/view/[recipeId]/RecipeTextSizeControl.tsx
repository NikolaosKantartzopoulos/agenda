'use client';

import { useId, useRef, useState, type PointerEvent } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    TextField,
} from '@mui/material';
import FormatSizeIcon from '@mui/icons-material/FormatSize';
import { translate as tr } from '@/i18n/translate';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredJsonPreference } from '@/lib/prefs/useStoredPreference';

const basePercent = 100;
const minPercent = 50;
const maxPercent = 300;
const swipeThreshold = 16;
const pixelsPerStep = 24;
const percentPerStep = 10;

function isTextSizePercent(value: unknown): value is number {
    return typeof value === 'number' && Number.isInteger(value) && value >= minPercent && value <= maxPercent;
}

export function useRecipeTextSize() {
    return useStoredJsonPreference(PREF_KEYS.recipesBodyTextSizePercent, basePercent, isTextSizePercent);
}

export default function RecipeTextSizeControl({ percent, onChange }: {
    percent: number;
    onChange: (percent: number) => void;
}) {
    const [draft, setDraft] = useState<string | null>(null);
    const dialogId = useId();
    const gesture = useRef<{
        pointerId: number;
        x: number;
        y: number;
        startPercent: number;
        lastPercent: number;
        resizing: boolean;
    } | null>(null);
    const suppressClick = useRef(false);
    const label = tr("Recipe text size");

    function resizeFromPointer(event: PointerEvent<HTMLButtonElement>) {
        const start = gesture.current;
        if (start?.pointerId !== event.pointerId) return;

        const horizontal = Math.abs(event.clientX - start.x);
        const vertical = start.y - event.clientY;
        const distance = Math.abs(vertical);
        if (Math.max(horizontal, distance) >= swipeThreshold) suppressClick.current = true;

        start.resizing ||= distance >= swipeThreshold && distance > horizontal * 1.25;
        if (!start.resizing) return;

        const steps = Math.sign(vertical) * Math.round(distance / pixelsPerStep);
        const nextPercent = Math.min(maxPercent, Math.max(minPercent, start.startPercent + steps * percentPerStep));
        if (nextPercent !== start.lastPercent) {
            start.lastPercent = nextPercent;
            onChange(nextPercent);
        }
    }

    return (
        <>
            <IconButton
                aria-label={`${label} · ${percent}%`}
                aria-haspopup="dialog"
                title={`${label} · ${percent}%`}
                onPointerDown={(event) => {
                    if (!event.isPrimary || event.button !== 0) return;
                    suppressClick.current = false;
                    gesture.current = {
                        pointerId: event.pointerId,
                        x: event.clientX,
                        y: event.clientY,
                        startPercent: percent,
                        lastPercent: percent,
                        resizing: false,
                    };
                    event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={resizeFromPointer}
                onPointerUp={resizeFromPointer}
                onLostPointerCapture={(event) => {
                    if (gesture.current?.pointerId === event.pointerId) gesture.current = null;
                }}
                onClick={(event) => {
                    if (suppressClick.current && event.detail > 0) return;
                    setDraft(String(percent));
                }}
                sx={{ flexShrink: 0, touchAction: 'pan-x pinch-zoom', userSelect: 'none' }}
            >
                <FormatSizeIcon fontSize="small" />
            </IconButton>

            <Dialog open={draft !== null} onClose={() => setDraft(null)} aria-labelledby={dialogId} maxWidth="xs" fullWidth>
                <Box component="form" onSubmit={(event) => {
                    event.preventDefault();
                    const nextPercent = Number(draft);
                    if (!isTextSizePercent(nextPercent)) return;
                    onChange(nextPercent);
                    setDraft(null);
                }}>
                    <DialogTitle id={dialogId}>{label}</DialogTitle>
                    <DialogContent>
                        <TextField
                            autoFocus
                            required
                            fullWidth
                            margin="dense"
                            type="number"
                            label={tr("Body text size (%)")}
                            value={draft ?? ''}
                            onChange={(event) => setDraft(event.target.value)}
                            slotProps={{ htmlInput: { min: minPercent, max: maxPercent, step: 1 } }}
                        />
                        <DialogContentText sx={{ mt: 1 }}>
                            {tr("Swipe up or down on the text size button to resize the text.")}
                        </DialogContentText>
                    </DialogContent>
                    <DialogActions sx={{ flexWrap: 'wrap' }}>
                        <Button type="button" onClick={() => {
                            onChange(basePercent);
                            setDraft(null);
                        }}>
                            {tr("Reset to base size")}
                        </Button>
                        <Button type="button" onClick={() => setDraft(null)}>{tr("Cancel")}</Button>
                        <Button type="submit" variant="contained">{tr("Apply")}</Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </>
    );
}
