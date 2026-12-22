'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {Alert, Box, Button, Paper, Stack, TextField, Typography, Container, Divider} from '@mui/material';
import { useCreateFolderPage } from '../../_hooks/useCreateFolderPage';
import LoadingSpinner from '@/components/LoadingSpinner';

export default function CreateFolderPage() {
    const {
        isLoaded, isAuthenticated, activeTeamId, title, setTitle, error,
        submitting, canSubmit, formRef, handleTitleKeyDown, handleSubmit, handleCancel,
    } = useCreateFolderPage();

    if (!isLoaded) return <LoadingSpinner centered sx={{ mt: 8 }} />;

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Container maxWidth="sm" sx={{ mt: 8 }}>
                <Paper variant="outlined" sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
                    <Typography variant="body1" gutterBottom sx={{
                        fontWeight: 600
                    }}>{tr("Access Restricted")}</Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>{tr("You need to be signed in to create folders.")}</Typography>
                </Paper>
            </Container>
        );
    }

    return (
        <Container maxWidth="sm" sx={{ mt: 6 }}>
            <Paper variant="outlined" sx={{ p: { xs: 3, md: 5 }, borderRadius: 4, bgcolor: 'background.paper' }}>
                <Stack spacing={4} component="form" ref={formRef} onSubmit={handleSubmit}>

                    <Typography component="h1" variant="body1" sx={{
                        fontWeight: 700
                    }}>{tr("Create Folder")}</Typography>

                    {error && <Alert severity={error.severity ?? 'error'} sx={{ borderRadius: 2 }}>{error.message || tr("Something went wrong.")}</Alert>}

                    <TextField
                        label={tr("Folder Title")}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onKeyDown={handleTitleKeyDown}
                        fullWidth
                        required
                        autoFocus
                        slotProps={{
                            input: { sx: { borderRadius: 2 } }
                        }}
                    />

                    <Divider />

                    <Stack direction="row" spacing={2} sx={{
                        justifyContent: "flex-end"
                    }}>
                        <Button variant="text" onClick={handleCancel} disabled={submitting} sx={{ textTransform: 'none', px: 3 }}>

                            {tr("Cancel")}
                        </Button>
                        <Button variant="contained" disableElevation type="submit" disabled={!canSubmit} sx={{ textTransform: 'none', px: 4, borderRadius: 2 }}>
                            {submitting ? tr("Creating…") : tr("Create Folder")}
                        </Button>
                    </Stack>
                </Stack>
            </Paper>
        </Container>
    );
}
