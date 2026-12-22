'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import { useCreateRecipePage } from '../_hooks/useCreateRecipePage';
import { useT } from '@/i18n/I18nProvider';
import LoadingSpinner from '@/components/LoadingSpinner';
import { contentBodyFieldSx } from '@/lib/ui/markdownStyles';

export default function CreateRecipePage() {
    const t = useT();
    const {
        // auth
        isLoaded,
        isAuthenticated,
        activeTeamId,
        // form
        title,
        setTitle,
        emoji,
        setEmoji,
        ingredients,
        setIngredients,
        method,
        setMethod,
        favorite,
        setFavorite,
        formRef,
        canSubmit,
        submitting,
        // error
        error,
        // handlers
        handleTitleKeyDown,
        handleSubmit,
        handleCancel,
    } = useCreateRecipePage();

    // Guards
    if (!isLoaded) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, px: 2 }}>
                <Paper sx={{ p: 3, maxWidth: 480, width: '100%' }}>
                    <Typography variant="body1" gutterBottom>

                        {tr("Not available")}
                    </Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("You need to be signed in and have an active team selected to create recipes.")}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, px: 2 }}>
            <Paper sx={{ p: 2, maxWidth: 720, width: '100%' }} elevation={3}>
                <Stack
                    spacing={2}
                    component="form"
                    ref={formRef}
                    onSubmit={handleSubmit}
                >
                    <Typography component="h1" variant="body1">{tr("Create Recipe")}</Typography>

                    {error && (
                        <Alert severity={error.severity ?? 'error'}>
                            {error.message || tr("Something went wrong while creating the recipe.")}
                        </Alert>
                    )}

                    <Stack direction="row" spacing={2}>
                        <TextField
                            label={tr("Title")}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onKeyDown={handleTitleKeyDown}
                            fullWidth
                            required
                            autoFocus
                        />
                        <TextField
                            label={tr("Emoji")}
                            value={emoji}
                            onChange={(e) => setEmoji(e.target.value)}
                            sx={{ maxWidth: 120 }}
                            slotProps={{
                                htmlInput: { maxLength: 4 }
                            }}
                        />
                    </Stack>

                    <TextField
                        label={tr("Ingredients (Markdown)")}
                        value={ingredients}
                        onChange={(e) => setIngredients(e.target.value)}
                        fullWidth
                        multiline
                        minRows={6}
                        sx={contentBodyFieldSx}
                        placeholder={t('recipes.ingredientsPlaceholder')}
                    />

                    <TextField
                        label={tr("Method (Markdown)")}
                        value={method}
                        onChange={(e) => setMethod(e.target.value)}
                        fullWidth
                        multiline
                        minRows={8}
                        sx={contentBodyFieldSx}
                        placeholder={t('recipes.stepsPlaceholder')}
                    />

                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={favorite}
                                onChange={(e) => setFavorite(e.target.checked)}
                            />
                        }
                        label={tr("Favorite")}
                    />

                    <Stack direction="row" spacing={2} sx={{
                        justifyContent: "flex-end"
                    }}>
                        <Button
                            variant="outlined"
                            onClick={handleCancel}
                            disabled={submitting}
                        >

                            {tr("Cancel")}
                        </Button>
                        <Button
                            variant="contained"
                            type="submit"
                            disabled={!canSubmit}
                        >
                            {submitting ? tr("Creating…") : tr("Create Recipe")}
                        </Button>
                    </Stack>
                </Stack>
            </Paper>
        </Box>
    );
}
