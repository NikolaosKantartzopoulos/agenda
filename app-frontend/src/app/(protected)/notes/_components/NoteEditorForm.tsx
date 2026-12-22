'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Divider,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { handleMarkdownPaste } from '@/lib/markdownPaste';
import { contentBodyFieldSx } from '@/lib/ui/markdownStyles';

type NoteEditorFormProps = {
    heading: string;
    subtitle?: React.ReactNode;
    headerExtra?: React.ReactNode;
    title: string;
    onTitleChange: (value: string) => void;
    body: string;
    onBodyChange: (value: string) => void;
    formRef: React.RefObject<HTMLFormElement | null>;
    onSubmit: (e: React.FormEvent) => void;
    onCancel: () => void;
    onTitleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    canSubmit: boolean;
    submitting: boolean;
    submitLabel: string;
    submittingLabel: string;
    cancelDisabled?: boolean;
    error?: { message: string; severity?: 'error' | 'warning' | 'info' } | null;
    footer?: React.ReactNode;
};

/** AppBar Toolbar + small slack so the page itself does not scroll. */
const VIEWPORT_OFFSET = { xs: 56, md: 72 } as const;

const borderlessFieldSx = {
    '& .MuiInputBase-root': {
        '&:before, &:after': { display: 'none' },
    },
    '& .MuiOutlinedInput-notchedOutline': { display: 'none' },
    '& .MuiInputBase-root.Mui-focused': {
        backgroundColor: 'transparent',
    },
} as const;

export function NoteEditorForm({
    heading,
    subtitle,
    headerExtra,
    title,
    onTitleChange,
    body,
    onBodyChange,
    formRef,
    onSubmit,
    onCancel,
    onTitleKeyDown,
    canSubmit,
    submitting,
    submitLabel,
    submittingLabel,
    cancelDisabled,
    error,
    footer,
}: NoteEditorFormProps) {
    const handleBodyKeyDown = (e: React.KeyboardEvent) => {
        if (e.key !== 'Enter' || !e.metaKey || e.shiftKey || e.ctrlKey) return;

        e.preventDefault();
        if (canSubmit) {
            formRef.current?.requestSubmit();
        }
    };

    return (
        <Box
            component="form"
            ref={formRef}
            onSubmit={onSubmit}
            sx={{
                display: 'flex',
                flexDirection: 'column',
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                px: { xs: 1.5, md: 2 },
                pt: { xs: 1, md: 1 },
                pb: { xs: 1, md: 1 },
                gap: 1,
                height: {
                    xs: `calc(100dvh - ${VIEWPORT_OFFSET.xs}px)`,
                    md: `calc(100dvh - ${VIEWPORT_OFFSET.md}px)`,
                },
                maxHeight: {
                    xs: `calc(100dvh - ${VIEWPORT_OFFSET.xs}px)`,
                    md: `calc(100dvh - ${VIEWPORT_OFFSET.md}px)`,
                },
                overflow: 'hidden',
            }}
        >
            <Stack
                direction="row"
                spacing={1}
                sx={{
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                    gap: 1,
                }}
            >
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography component="h1" variant="body1" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
                        {heading}
                    </Typography>
                    {subtitle && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
                            {subtitle}
                        </Typography>
                    )}
                    {headerExtra}
                </Box>

                <Stack direction="row" spacing={1} sx={{ flexShrink: 0, pt: 0.25 }}>
                    <Button
                        variant="text"
                        size="small"
                        onClick={onCancel}
                        disabled={cancelDisabled ?? submitting}
                        sx={{ textTransform: 'none', px: { xs: 1, md: 2 } }}
                    >

                        {tr("Cancel")}
                    </Button>
                    <Button
                        variant="contained"
                        disableElevation
                        size="small"
                        type="submit"
                        disabled={!canSubmit}
                        sx={{ textTransform: 'none', px: { xs: 1.5, md: 2.5 }, borderRadius: 2, whiteSpace: 'nowrap' }}
                    >
                        {submitting ? submittingLabel : submitLabel}
                    </Button>
                </Stack>
            </Stack>

            {error && (
                <Alert severity={error.severity ?? 'error'} sx={{ borderRadius: 2, flexShrink: 0 }}>
                    {error.message}
                </Alert>
            )}

            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    px: { xs: 0, md: 2 },
                    borderLeft: { xs: 'none', md: '1px solid' },
                    borderRight: { xs: 'none', md: '1px solid' },
                    borderColor: { md: 'divider' },
                }}
            >
                <TextField
                    placeholder={tr("Title")}
                    variant="standard"
                    value={title}
                    onChange={(e) => onTitleChange(e.target.value)}
                    onKeyDown={onTitleKeyDown}
                    fullWidth
                    required
                    autoFocus
                    slotProps={{
                        input: { disableUnderline: true },
                    }}
                    sx={{
                        flexShrink: 0,
                        ...borderlessFieldSx,
                        '& .MuiInputBase-input': {
                            fontSize: '1.25rem',
                            fontWeight: 600,
                            lineHeight: 1.35,
                            py: 0.75,
                            px: 0,
                        },
                    }}
                />

                <Divider sx={{ flexShrink: 0 }} />

                <TextField
                    placeholder={tr("Body (Markdown)")}
                    variant="standard"
                    value={body}
                    onChange={(e) => onBodyChange(e.target.value)}
                    onPaste={(e) => handleMarkdownPaste(e, onBodyChange)}
                    onKeyDown={handleBodyKeyDown}
                    fullWidth
                    multiline
                    slotProps={{
                        input: { disableUnderline: true },
                    }}
                    sx={{
                        flex: 1,
                        minHeight: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        ...borderlessFieldSx,
                        ...contentBodyFieldSx,
                        '& .MuiInputBase-root': {
                            flex: 1,
                            minHeight: 0,
                            height: '100%',
                            alignItems: 'stretch',
                            overflow: 'hidden',
                            '&:before, &:after': { display: 'none' },
                        },
                        '& textarea.MuiInputBase-input': {
                            ...contentBodyFieldSx['& textarea.MuiInputBase-input'],
                            height: '100% !important',
                            overflow: 'auto !important',
                            boxSizing: 'border-box',
                        },
                    }}
                />
            </Box>

            {footer && (
                <Box sx={{ flexShrink: 0, pt: 0.5 }}>
                    {footer}
                </Box>
            )}
        </Box>
    );
}
