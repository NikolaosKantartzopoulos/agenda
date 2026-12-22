'use client';

import { translate as tr } from '@/i18n/translate';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Typography,
} from '@mui/material';
import FolderIcon from '@mui/icons-material/Folder';
import LoadingSpinner from '@/components/LoadingSpinner';
import { useTeamUserColors } from '@/hooks/useTeamUserColors';
import type { NoteFolderDto } from '../_types/notes-types';

type Props = {
    open: boolean;
    loading?: boolean;
    folders: NoteFolderDto[];
    title?: string;
    onClose: () => void;
    onPick: (folderId: string) => void;
};

export default function PickNoteFolderDialog({
    open,
    loading = false,
    folders,
    title = tr("Choose a folder"),
    onClose,
    onPick,
}: Props) {
    const { userStyleForMatchingLabel } = useTeamUserColors();
    const sorted = [...folders].sort((a, b) =>
        (a.title ?? '').localeCompare(b.title ?? '', ['el', 'en'], {
            sensitivity: 'base',
            ignorePunctuation: true,
            numeric: true,
        })
    );

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                {loading ? (
                    <LoadingSpinner sx={{ py: 3 }} />
                ) : sorted.length === 0 ? (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>

                        {tr("You don&apos;t have any folders yet. Create one first.")}
                    </Typography>
                ) : (
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: 1,
                            maxHeight: 420,
                            overflowY: 'auto',
                        }}
                    >
                        {sorted.map((folder) => {
                            const userFill = userStyleForMatchingLabel(folder.title);

                            return (
                                <Button
                                    key={folder.uuid}
                                    variant="outlined"
                                    onClick={() => onPick(folder.uuid)}
                                    startIcon={<FolderIcon fontSize="small" />}
                                    sx={{
                                        justifyContent: 'flex-start',
                                        textTransform: 'none',
                                        fontWeight: 500,
                                        px: 1.5,
                                        py: 1.25,
                                        borderColor: userFill?.backgroundColor ?? 'divider',
                                        color: userFill ? '#fff' : 'text.primary',
                                        minWidth: 0,
                                        ...(userFill ?? {}),
                                        '&:hover': userFill
                                            ? {
                                                  ...userFill,
                                                  color: '#fff',
                                                  borderColor: userFill.backgroundColor,
                                                  filter: 'brightness(0.92)',
                                              }
                                            : {
                                                  borderColor: 'text.disabled',
                                                  bgcolor: 'action.hover',
                                              },
                                        '& .MuiButton-startIcon': { mr: 1 },
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        noWrap
                                        sx={{ fontWeight: 500, textAlign: 'left', minWidth: 0 }}
                                    >
                                        {folder.title}
                                    </Typography>
                                </Button>
                            );
                        })}
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onClose}>{tr("Cancel")}</Button>
            </DialogActions>
        </Dialog>
    );
}
