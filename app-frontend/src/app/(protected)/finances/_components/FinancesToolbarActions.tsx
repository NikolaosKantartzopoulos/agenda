'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Button, Fab, IconButton, Stack, Tooltip, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';

type Props = {
    onRefresh?: () => void;
    onAdd?: () => void;
    addLabel?: string;
    refreshing?: boolean;
};

export default function FinancesToolbarActions({
    onRefresh,
    onAdd,
    addLabel = tr("Add"),
    refreshing,
}: Props) {
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

    return (
        <Stack direction="row" spacing={1} sx={{
            alignItems: "center"
        }}>
            {onRefresh ? (
                isDesktop ? (
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<RefreshIcon fontSize="small" />}
                        onClick={onRefresh}
                        disabled={refreshing}
                        sx={{ textTransform: 'none' }}
                    >

                        {tr("Refresh")}
                    </Button>
                ) : (
                    <Tooltip title={tr("Refresh")}>
                        <span>
                            <IconButton
                                size="small"
                                onClick={onRefresh}
                                disabled={refreshing}
                                aria-label={tr("Refresh")}
                            >
                                <RefreshIcon fontSize="small" />
                            </IconButton>
                        </span>
                    </Tooltip>
                )
            ) : null}
            {onAdd ? (
                isDesktop ? (
                    <Button
                        size="small"
                        variant="contained"
                        startIcon={<AddIcon fontSize="small" />}
                        onClick={onAdd}
                        sx={{ textTransform: 'none' }}
                    >
                        {addLabel}
                    </Button>
                ) : (
                    <Tooltip title={addLabel}>
                        <Fab color="primary" size="small" onClick={onAdd} aria-label={addLabel}>
                            <AddIcon />
                        </Fab>
                    </Tooltip>
                )
            ) : null}
        </Stack>
    );
}
