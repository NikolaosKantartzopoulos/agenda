'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Divider, TextField } from '@mui/material';
import { handleMarkdownPaste } from '@/lib/markdownPaste';
import {
    eventBorderlessInputProps,
    eventNoteFieldSx,
    eventTitleFieldSx,
} from './eventEditorFieldSx';

type EventEditorTextFieldsProps = {
    title: string;
    onTitleChange: (value: string) => void;
    titleRef?: React.RefObject<HTMLInputElement | null>;
    titleError?: string | null;
    note: string;
    onNoteChange: (value: string) => void;
    location: string;
    onLocationChange: (value: string) => void;
    hideTitle?: boolean;
    hideLocation?: boolean;
    stretchNote?: boolean;
};

export function EventEditorTextFields({
    title,
    onTitleChange,
    titleRef,
    titleError,
    note,
    onNoteChange,
    location,
    onLocationChange,
    hideTitle = false,
    hideLocation = false,
    stretchNote = false,
}: EventEditorTextFieldsProps) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                ...(stretchNote
                    ? {
                          flex: { xs: 1, md: 'none' },
                          minHeight: { xs: 0, md: 'auto' },
                      }
                    : {}),
            }}
        >
            {hideTitle ? null : (
                <TextField
                    placeholder={tr("Title")}
                    variant="standard"
                    value={title}
                    onChange={(e) => onTitleChange(e.target.value)}
                    fullWidth
                    required
                    inputRef={titleRef}
                    error={!!titleError}
                    helperText={titleError ?? undefined}
                    slotProps={{
                        input: eventBorderlessInputProps,
                    }}
                    sx={{ ...eventTitleFieldSx, flexShrink: 0 }}
                />
            )}

            <Divider sx={{ flexShrink: 0 }} />

            <TextField
                placeholder={tr("Note")}
                variant="standard"
                value={note}
                onChange={(e) => onNoteChange(e.target.value)}
                onPaste={(e) => handleMarkdownPaste(e, onNoteChange)}
                fullWidth
                multiline
                minRows={stretchNote ? 3 : 5}
                slotProps={{
                    input: eventBorderlessInputProps,
                }}
                sx={{
                    ...eventNoteFieldSx,
                    ...(stretchNote
                        ? {
                              flex: { xs: 1, md: 'none' },
                              minHeight: { xs: 0, md: 'auto' },
                              '& .MuiInputBase-root': {
                                  height: { xs: '100%', md: 'auto' },
                                  alignItems: 'flex-start',
                                  '&:before, &:after': { display: 'none' },
                              },
                          }
                        : {}),
                }}
            />

            <Divider sx={{ flexShrink: 0, mb: hideLocation ? 0 : 1 }} />

            {hideLocation ? null : (
                <>
                    <TextField
                        placeholder={tr("Location")}
                        variant="standard"
                        value={location}
                        onChange={(e) => onLocationChange(e.target.value)}
                        fullWidth
                        slotProps={{
                            input: eventBorderlessInputProps,
                        }}
                        sx={eventTitleFieldSx}
                    />

                    <Divider sx={{ mb: 1 }} />
                </>
            )}
        </Box>
    );
}
