'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    List,
    ListItemButton,
    ListItemText,
    Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';

import { QUICK_GO_BY_KEY, QUICK_GO_LETTERS } from './quick-go-targets';

/**
 * Detect ⌘⌥G / Ctrl+Alt+G using `e.code`, not `e.key`.
 * On macOS, Option+letter usually inserts a different character (⌥G → "©"),
 * so `e.key` is almost never the letter "g" and the shortcut would never fire.
 */
function isGoHotkey(e: KeyboardEvent) {
    if (e.repeat) return false;
    if (e.code !== 'KeyG') return false;
    // macOS: ⌘ + Option + G; Windows/Linux: Ctrl + Alt + G
    return (e.metaKey || e.ctrlKey) && e.altKey && !e.shiftKey;
}

/** Letter from the physical key, so Option still held from ⌘⌥G still matches. */
function letterFromCode(code: string): string | null {
    const m = /^Key([A-Z])$/.exec(code);
    return m?.[1] ? m[1].toLowerCase() : null;
}

export default function QuickGoPalette() {
    const router = useRouter();
    const [open, setOpen] = React.useState(false);

    const close = React.useCallback(() => {
        setOpen(false);
    }, []);

    const go = React.useCallback(
        (href: string) => {
            close();
            router.push(href);
        },
        [router, close]
    );

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (!isGoHotkey(e)) return;
            e.preventDefault();
            e.stopPropagation();
            setOpen((prev) => !prev);
        };

        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    }, []);

    React.useEffect(() => {
        if (!open) return;

        const onKey = (e: KeyboardEvent) => {
            if (isGoHotkey(e)) return;
            if (e.repeat) return;

            const letter = letterFromCode(e.code);
            if (!letter) return;

            const target = QUICK_GO_BY_KEY[letter];
            if (!target) return;

            e.preventDefault();
            e.stopPropagation();
            go(target.href);
        };

        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    }, [open, go]);

    return (
        <Dialog
            open={open}
            onClose={close}
            fullWidth
            maxWidth="sm"
            slotProps={{
                paper: { sx: { borderRadius: 2 } },
            }}
        >
            <Box data-quick-go-root>
                <DialogTitle sx={{ pb: 0.5 }}>
                    <Typography variant="body1" component="span" sx={{ fontWeight: 700 }}>

                        {tr("Go to…")}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{
                            color: 'text.secondary',
                            display: 'block',
                            mt: 0.5,
                        }}
                    >

                        {tr("One letter to go · Esc to close · ⌘⌥G / Ctrl+Alt+G to toggle")}
                    </Typography>
                </DialogTitle>
                <DialogContent sx={{ pt: 1 }}>
                    <List
                        dense
                        disablePadding
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gridTemplateRows: 'repeat(13, auto)',
                            gridAutoFlow: 'column',
                            columnGap: 1,
                        }}
                    >
                        {QUICK_GO_LETTERS.map((letter) => {
                            const target = QUICK_GO_BY_KEY[letter];
                            return (
                                <ListItemButton
                                    key={letter}
                                    disabled={!target}
                                    onClick={() => target && go(target.href)}
                                    sx={{ borderRadius: 1, mb: 0.25, gap: 1.5, minWidth: 0 }}
                                >
                                    <Box
                                        component="span"
                                        sx={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            minWidth: 28,
                                            height: 28,
                                            px: 0.75,
                                            borderRadius: 1,
                                            border: 1,
                                            borderColor: 'divider',
                                            bgcolor: 'action.hover',
                                            fontFamily:
                                                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                                            fontSize: '0.85rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                        }}
                                    >
                                        {letter}
                                    </Box>
                                    <ListItemText
                                        primary={target?.label ?? '—'}
                                        slotProps={{
                                            primary: {
                                                sx: {
                                                    fontWeight: target ? 600 : 400,
                                                    color: target ? 'text.primary' : 'text.disabled',
                                                },
                                                noWrap: true,
                                            },
                                        }}
                                    />
                                </ListItemButton>
                            );
                        })}
                    </List>
                </DialogContent>
            </Box>
        </Dialog>
    );
}
