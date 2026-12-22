'use client';

import * as React from 'react';
import { Box, ButtonBase, Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { NAVBAR_HEIGHT } from '@/components/navbar/navbarLayout';
import { translate as tr } from '@/i18n/translate';

export function foodInitialRowId(initial: string): string {
    return `meal-food-initial-${initial}`;
}

function letterAtPointer(event: React.PointerEvent<HTMLElement>): string | undefined {
    const button = document.elementFromPoint(event.clientX, event.clientY)
        ?.closest<HTMLElement>('[data-food-letter]');
    return button && event.currentTarget.contains(button) ? button.dataset.foodLetter : undefined;
}

function jumpToLetter(initial: string) {
    const row = document.getElementById(foodInitialRowId(initial));
    if (!row) return;

    row.querySelector('button')?.focus({ preventScroll: true });
    window.scrollBy({
        top: row.getBoundingClientRect().top - NAVBAR_HEIGHT - 8,
        behavior: 'instant',
    });
}

export default function FoodAlphabetIndex({ initials, open, onClose }: {
    initials: string[];
    open: boolean;
    onClose: () => void;
}) {
    const titleId = React.useId();
    const pendingInitial = React.useRef<string | null>(null);
    const swipeRef = React.useRef<{ pointerId: number; initial: string } | null>(null);
    const [swipeInitial, setSwipeInitial] = React.useState<string | null>(null);

    const selectLetter = (initial: string) => {
        if (pendingInitial.current !== null) return;
        pendingInitial.current = initial;
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            aria-labelledby={titleId}
            maxWidth="xs"
            fullWidth
            slotProps={{
                transition: {
                    onExited: () => {
                        const initial = pendingInitial.current;
                        pendingInitial.current = null;
                        swipeRef.current = null;
                        setSwipeInitial(null);
                        if (initial !== null) jumpToLetter(initial);
                    },
                },
            }}
        >
            <DialogTitle id={titleId} sx={{ pr: 6 }}>
                {tr("Food alphabet")}
                <IconButton
                    aria-label={tr("Close")}
                    onClick={onClose}
                    sx={{ position: 'absolute', right: 8, top: 8 }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <Box
                    component="nav"
                    aria-labelledby={titleId}
                    onPointerDown={(event) => {
                        if (!event.isPrimary || event.button !== 0 || event.pointerType === 'mouse') return;
                        const initial = letterAtPointer(event);
                        if (initial === undefined) return;
                        event.currentTarget.setPointerCapture(event.pointerId);
                        swipeRef.current = { pointerId: event.pointerId, initial };
                        setSwipeInitial(initial);
                    }}
                    onPointerMove={(event) => {
                        const swipe = swipeRef.current;
                        if (swipe?.pointerId !== event.pointerId) return;
                        const initial = letterAtPointer(event);
                        if (initial === undefined || initial === swipe.initial) return;
                        swipe.initial = initial;
                        setSwipeInitial(initial);
                    }}
                    onPointerUp={(event) => {
                        const swipe = swipeRef.current;
                        if (swipe?.pointerId !== event.pointerId) return;
                        selectLetter(letterAtPointer(event) ?? swipe.initial);
                    }}
                    onLostPointerCapture={(event) => {
                        if (swipeRef.current?.pointerId !== event.pointerId) return;
                        swipeRef.current = null;
                        setSwipeInitial(null);
                    }}
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(40px, 1fr))',
                        gap: 0.5,
                    }}
                >
                    {initials.map((initial) => (
                        <ButtonBase
                            key={initial}
                            data-food-letter={initial}
                            aria-controls={foodInitialRowId(initial)}
                            onClick={() => selectLetter(initial)}
                            sx={{
                                typography: 'subtitle2',
                                minHeight: 40,
                                border: 1,
                                borderColor: 'divider',
                                borderRadius: 1,
                                touchAction: 'none',
                                bgcolor: swipeInitial === initial ? 'action.selected' : undefined,
                                '&:hover, &.Mui-focusVisible': { bgcolor: 'action.hover' },
                            }}
                        >
                            {initial.toUpperCase() || '#'}
                        </ButtonBase>
                    ))}
                </Box>
            </DialogContent>
        </Dialog>
    );
}
