'use client';

import { useRef, type PointerEvent } from 'react';
import { Chip, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { ItemId } from '../_types/shopping-types';

type Density = 'compact' | 'comfortable';

export type ShoppingChipItem = {
    itemId: ItemId;
    displayName: string;
    emoji: string | null;
    isSelected: boolean;
};

type ShoppingItemChipProps = {
    it: ShoppingChipItem;
    onToggle: (itemId: ItemId) => void;
    onEdit: (itemId: ItemId) => void;
    density?: Density;
};

const LONG_PRESS_MS = 450;
const PRESS_MOVE_TOLERANCE_PX = 8;

export function ShoppingItemChip({ it, onToggle, onEdit, density = 'compact' }: ShoppingItemChipProps) {
    const compact = density === 'compact';
    const press = useRef<{ id: number; x: number; y: number; startedAt: number; blocked: boolean } | null>(null);

    const cancelPress = (event: PointerEvent) => {
        const current = press.current;
        if (current?.id === event.pointerId) current.blocked = true;
    };

    const trackPress = (event: PointerEvent) => {
        const current = press.current;
        if (current?.id !== event.pointerId) return;
        if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > PRESS_MOVE_TOLERANCE_PX) {
            current.blocked = true;
        }
    };

    return (
        <Chip
            size="small"
            variant="outlined"
            onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                press.current = {
                    id: event.pointerId,
                    x: event.clientX,
                    y: event.clientY,
                    startedAt: event.timeStamp,
                    blocked: false,
                };
            }}
            onPointerMove={trackPress}
            onPointerCancel={cancelPress}
            onPointerLeave={(event) => {
                if (event.buttons !== 0) cancelPress(event);
            }}
            onPointerUp={(event) => {
                trackPress(event);
                const current = press.current;
                if (current?.id !== event.pointerId || current.blocked) return;
                if (event.timeStamp - current.startedAt >= LONG_PRESS_MS) {
                    current.blocked = true;
                    onEdit(it.itemId);
                }
            }}
            onContextMenu={(event) => {
                if (press.current) event.preventDefault();
            }}
            onClick={(event) => {
                const blocked = event.detail !== 0 && press.current?.blocked;
                press.current = null;
                if (blocked) return;

                if (event.shiftKey) {
                    event.preventDefault();
                    onEdit(it.itemId);
                } else {
                    onToggle(it.itemId);
                }
            }}
            aria-pressed={it.isSelected}
            aria-label={`${it.displayName} ${it.isSelected ? 'selected' : 'inactive'}`}
            label={
                <Stack
                    direction="row"
                    spacing={0.4}
                    sx={{ alignItems: 'center', minWidth: 0, maxWidth: '100%' }}
                >
                    {it.emoji ? (
                        <span aria-hidden="true" style={{ flexShrink: 0, lineHeight: 1, fontSize: compact ? 12 : 14 }}>
                            {it.emoji}
                        </span>
                    ) : null}
                    <Typography
                        component="span"
                        sx={{
                            fontWeight: 'fontWeightRegular',
                            fontSize: compact ? '0.68rem' : '0.75rem',
                            lineHeight: 1.15,
                            paddingBlock: '0.12em',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        {it.displayName}
                    </Typography>
                </Stack>
            }
            slotProps={{
                label: {
                    sx: {
                        display: 'flex',
                        alignItems: 'center',
                        height: '100%',
                        px: compact ? 0.4 : 0.6,
                        py: 0,
                        minWidth: 0,
                        overflow: 'hidden',
                    },
                },
            }}
            sx={{
                height: `calc(${compact ? 24 : 28}px + var(--shopping-item-extra-height, 0px))`,
                borderRadius: 1,
                cursor: 'pointer',
                WebkitTouchCallout: 'none',
                maxWidth: '100%',
                transition: 'background-color 120ms ease, border-color 120ms ease, box-shadow 120ms ease',
                ...(it.isSelected
                    ? {
                          bgcolor: (t) => alpha(t.palette.success.main, t.palette.mode === 'dark' ? 0.28 : 0.16),
                          borderColor: 'success.main',
                          borderWidth: 1.5,
                          borderStyle: 'solid',
                          color: 'success.dark',
                          boxShadow: (t) => `inset 0 0 0 1px ${alpha(t.palette.success.main, 0.35)}`,
                          '& .MuiChip-label': { color: 'inherit' },
                      }
                    : {
                          bgcolor: (t) => alpha(t.palette.text.primary, t.palette.mode === 'dark' ? 0.04 : 0.02),
                          borderColor: (t) => alpha(t.palette.text.primary, 0.18),
                          '&:hover': {
                              bgcolor: (t) => alpha(t.palette.text.primary, t.palette.mode === 'dark' ? 0.1 : 0.06),
                              borderColor: (t) => alpha(t.palette.text.primary, 0.32),
                          },
                      }),
            }}
        />
    );
}
