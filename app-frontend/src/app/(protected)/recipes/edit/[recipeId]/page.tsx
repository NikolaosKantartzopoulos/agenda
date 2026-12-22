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
import { useParams } from 'next/navigation';

import type { RecipeId } from '../../_types/recipes-types';
import { useRecipeEditPage } from '../../_hooks/useRecipeEditPage';
import LoadingSpinner from '@/components/LoadingSpinner';
import { contentBodyFieldSx } from '@/lib/ui/markdownStyles';

export default function EditRecipePage() {
    const params = useParams<{ recipeId: string }>();
    const recipeId = params.recipeId as RecipeId;

    const {
        // auth
        isLoaded,
        isAuthenticated,
        activeTeamId,
        // data
        recipe,
        recipeLoading,
        // form
        formRef,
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
        canSubmit,
        submitting,
        // error
        error,
        // handlers
        handleTitleKeyDown,
        handleSubmit,
        handleCancel,
    } = useRecipeEditPage(recipeId);

    // Guards
    if (!isLoaded || recipeLoading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3, maxWidth: 480, width: '100%' }}>
                    <Typography variant="body1" gutterBottom>

                        {tr("Not available")}
                    </Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("You need to be signed in with an active team to edit recipes.")}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    if (!recipe) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3, maxWidth: 480, width: '100%' }}>
                    <Typography variant="body1" gutterBottom>

                        {tr("Recipe not found")}
                    </Typography>
                    {error && (
                        <Typography variant="body2" sx={{
                            color: "text.secondary"
                        }}>
                            {error.message}
                        </Typography>
                    )}
                    <Box sx={{ mt: 2 }}>
                        <Button variant="contained" onClick={handleCancel}>

                            {tr("Back to recipes")}
                        </Button>
                    </Box>
                </Paper>
            </Box>
        );
    }

    // View
    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, px: 1 }}>
            <Paper sx={{ p: 2, maxWidth: 720, width: '100%' }} elevation={3}>
                <Stack
                    spacing={2}
                    component="form"
                    ref={formRef}
                    onSubmit={handleSubmit}
                >
                    <Typography component="h1" variant="body1">{tr("Edit Recipe")}</Typography>

                    {error && (
                        <Alert severity={error.severity ?? 'error'}>
                            {error.message ||
                                tr("Something went wrong while updating the recipe.")}
                        </Alert>
                    )}

                    <Stack direction="row" spacing={1}>
                        <TextField
                            label={tr("Emoji")}
                            value={emoji}
                            onChange={(e) => setEmoji(e.target.value)}
                            sx={{ width: 90 }}
                            slotProps={{
                                htmlInput: { maxLength: 4 }
                            }}
                        />
                        <TextField
                            label={tr("Title")}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onKeyDown={handleTitleKeyDown}
                            fullWidth
                            required
                        />
                    </Stack>

                    <TextField
                        label={tr("Ingredients (Markdown supported)")}
                        value={ingredients}
                        onChange={(e) => setIngredients(e.target.value)}
                        fullWidth
                        multiline
                        minRows={6}
                        sx={contentBodyFieldSx}
                    />

                    <TextField
                        label={tr("Method (Markdown supported)")}
                        value={method}
                        onChange={(e) => setMethod(e.target.value)}
                        fullWidth
                        multiline
                        minRows={8}
                        sx={contentBodyFieldSx}
                    />

                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={favorite}
                                onChange={(e) => setFavorite(e.target.checked)}
                            />
                        }
                        label={tr("Mark as favorite")}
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
                            {submitting ? tr("Saving…") : tr("Save Changes")}
                        </Button>
                    </Stack>
                </Stack>
            </Paper>
        </Box>
    );
}
