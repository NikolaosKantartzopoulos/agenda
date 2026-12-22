'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Tooltip, Typography, IconButton } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';

type PaletteItem = { username: string; label: string; color: string };

type Props = {
    items: PaletteItem[];
    selectedUsername: string | null;
    onToggle: (username: string, color: string, label: string) => void;
};

export default function MemberPalette({ items, selectedUsername, onToggle }: Props) {
    return (
        <Box sx={{ display: 'grid', gap: 1.5 }}>
            <Typography variant="caption" sx={{ opacity: 0.8, textTransform: 'none' }}>

                {tr("optionally tie to a member (also applies their color)")}
            </Typography>

            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                    gap: 1.5,
                }}
            >
                {items.map(({ username, color, label }) => {
                    const selected = selectedUsername === username;
                    return (
                        <Tooltip key={username} title={label}>
                            <Box
                                role="button"
                                aria-label={tr("choose {0} as owner", [label])}
                                tabIndex={0}
                                onClick={() => onToggle(username, color, label)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        onToggle(username, color, label);
                                    }
                                }}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    p: 1,
                                    borderRadius: 1,
                                    border: '1px solid',
                                    borderColor: selected ? 'primary.main' : 'divider',
                                    cursor: 'pointer',
                                    outline: 'none',
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 28,
                                        height: 22,
                                        borderRadius: 0.75,
                                        border: '1px solid',
                                        borderColor: selected ? 'primary.main' : 'divider',
                                        bgcolor: color,
                                        flex: '0 0 28px',
                                        position: 'relative',
                                    }}
                                >
                                    {selected && (
                                        <IconButton
                                            size="small"
                                            sx={{
                                                position: 'absolute',
                                                top: -10,
                                                right: -10,
                                                bgcolor: 'background.paper',
                                                border: '1px solid',
                                                borderColor: 'divider',
                                                width: 20,
                                                height: 20,
                                            }}
                                            tabIndex={-1}
                                            disableRipple
                                        >
                                            <CheckIcon fontSize="small" />
                                        </IconButton>
                                    )}
                                </Box>
                                <Typography variant="body2" noWrap title={label} sx={{ textTransform: 'none' }}>
                                    {label}
                                </Typography>
                            </Box>
                        </Tooltip>
                    );
                })}
            </Box>
        </Box>
    );
}
