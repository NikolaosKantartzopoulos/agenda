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
import type { EventSeriesDto } from '../_types/calendar-types';

type Props = {
    open: boolean;
    loading: boolean;
    folders: EventSeriesDto[];
    onClose: () => void;
    onPick: (seriesId: string) => void;
};

export default function PickSeriesFolderDialog({
    open,
    loading,
    folders,
    onClose,
    onPick,
}: Props) {
    const { userStyleForMatchingLabel } = useTeamUserColors();

    const sorted = [...folders].sort((a, b) =>
        a.seriesTitle.localeCompare(b.seriesTitle, ['el', 'en'], {
            sensitivity: 'base',
            ignorePunctuation: true,
            numeric: true,
        })
    );

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>{tr("Choose a folder")}</DialogTitle>
            <DialogContent>
                {loading ? (
                    <LoadingSpinner sx={{ py: 3 }} />
                ) : sorted.length === 0 ? (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>

                        {tr("You don&apos;t have any folders yet. Create one from Series first.")}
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
                        {sorted.map((s) => {
                            const userFill = userStyleForMatchingLabel(s.seriesTitle);
                            return (
                                <Button
                                    key={s.eventSeriesId}
                                    variant="outlined"
                                    onClick={() => onPick(s.eventSeriesId)}
                                    startIcon={
                                        <FolderIcon
                                            fontSize="small"
                                            sx={{ color: userFill?.backgroundColor }}
                                        />
                                    }
                                    sx={{
                                        justifyContent: 'flex-start',
                                        textTransform: 'none',
                                        fontWeight: 500,
                                        px: 1.5,
                                        py: 1.25,
                                        borderColor: 'divider',
                                        color: 'text.primary',
                                        minWidth: 0,
                                        '& .MuiButton-startIcon': { mr: 1 },
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        noWrap
                                        sx={{ fontWeight: 500, textAlign: 'left', minWidth: 0 }}
                                    >
                                        {s.seriesTitle}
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
