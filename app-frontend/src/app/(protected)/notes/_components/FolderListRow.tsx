'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useTeamUserColors } from '@/hooks/useTeamUserColors';
import { NoteFolderDto } from '../_types/notes-types';

type Props = {
    folders: NoteFolderDto[];
    onOpenFolder: (folderId: string) => void;
    /** When set (e.g. on `/notes/folders/[id]`), that folder is highlighted; name-based colors still apply. */
    selectedFolderId?: string | null;
};

export function FolderListRow({ folders, onOpenFolder, selectedFolderId }: Props) {
    const { userStyleForMatchingLabel } = useTeamUserColors();

    if (folders.length === 0) {
        return (
            <Typography
                variant="body2"
                sx={{
                    color: "text.secondary",
                    fontStyle: 'italic',
                    mb: 2
                }}>{tr("You don't have any folders yet. Create one to start organizing your notes.")}
                            </Typography>
        );
    }

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                overflowX: 'auto',
                pb: 1,
                '&::-webkit-scrollbar': { display: 'none' },
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
            }}
        >
            {folders.map((folder) => {
                const userFill = userStyleForMatchingLabel(folder.title);
                const isSelected =
                    selectedFolderId != null && selectedFolderId !== '' && folder.uuid === selectedFolderId;

                const base = {
                    flex: '0 0 auto' as const,
                    textTransform: 'none' as const,
                    whiteSpace: 'nowrap' as const,
                    borderRadius: 2,
                    px: 0.75,
                    py: 0.25,
                };

                if (userFill) {
                    return (
                        <Button
                            key={folder.uuid}
                            onClick={() => onOpenFolder(folder.uuid)}
                            variant="text"
                            size="small"
                            sx={{
                                ...base,
                                fontWeight: 500,
                                ...userFill,
                                color: '#fff',
                                border: '1px solid',
                                borderColor: userFill.backgroundColor,
                                '&:hover': {
                                    ...userFill,
                                    color: '#fff',
                                    borderColor: userFill.backgroundColor,
                                    filter: 'brightness(0.92)',
                                },
                            }}
                        >
                            {folder.title}
                        </Button>
                    );
                }

                if (isSelected) {
                    return (
                        <Button
                            key={folder.uuid}
                            onClick={() => onOpenFolder(folder.uuid)}
                            variant="text"
                            size="small"
                            sx={{
                                ...base,
                                fontWeight: 600,
                                color: 'primary.contrastText',
                                bgcolor: 'primary.main',
                                border: 'none',
                                '&:hover': { bgcolor: 'primary.dark' },
                            }}
                        >
                            {folder.title}
                        </Button>
                    );
                }

                return (
                    <Button
                        key={folder.uuid}
                        onClick={() => onOpenFolder(folder.uuid)}
                        variant="text"
                        size="small"
                        sx={{
                            ...base,
                            fontWeight: 500,
                            color: 'text.primary',
                            bgcolor: 'background.paper',
                            border: '1px solid',
                            borderColor: 'divider',
                            '&:hover': {
                                bgcolor: 'action.hover',
                                borderColor: 'text.disabled',
                            },
                        }}
                    >
                        {folder.title}
                    </Button>
                );
            })}
        </Box>
    );
}
