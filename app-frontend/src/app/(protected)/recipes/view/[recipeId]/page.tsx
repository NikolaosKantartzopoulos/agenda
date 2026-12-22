'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';

import {
    Alert,
    Box,
    Button,
    Divider,
    IconButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Paper,
    Snackbar,
    Stack,
    Typography,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import SettingsIcon from '@mui/icons-material/Settings';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarIcon from '@mui/icons-material/Star';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import { useQueryClient } from '@tanstack/react-query';
import { useMeContext } from '@/contexts/me-context';
import {
    getRecipe,
    deleteRecipe,
    toggleRecipeFavorite,
} from '../../_api/recipes-client';
import type {
    RecipeId,
    RecipeDto,
    ApiError,
    TeamId,
} from '@/app/(protected)/recipes/_types/recipes-types';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import MarkdownBody from '@/components/MarkdownBody';
import { contentBodyInset } from '@/lib/ui/markdownStyles';
import { invalidateRecipesCache } from '../../_helpers/invalidateRecipesCache';
import RecipeTextSizeControl, { useRecipeTextSize } from './RecipeTextSizeControl';

function RecipeSection({
    title,
    children,
    textSizePercent,
}: {
    title: string;
    children: string;
    textSizePercent: number;
}) {
    return (
        <Box sx={{ pt: { xs: contentBodyInset, md: 0 } }}>
            <Typography component="h2" variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5, px: { xs: contentBodyInset, md: 0 } }}>
                {title}
            </Typography>
            <MarkdownBody
                sx={{
                    '--app-font-size-scale': textSizePercent / 100,
                    '&& th': { fontSize: 'calc(var(--app-table-header-size) * var(--app-font-size-scale)) !important' },
                    border: { xs: 'none', md: '1px solid' },
                    borderColor: { md: 'divider' },
                    borderRadius: { md: 1 },
                }}
            >
                {children}
            </MarkdownBody>
        </Box>
    );
}

export default function RecipeViewPage() {
    const params = useParams<{ recipeId: string }>();
    const recipeId = params.recipeId as RecipeId;

    const router = useRouter();
    const queryClient = useQueryClient();
    const { activeTeamId, isLoaded, isAuthenticated } = useMeContext();

    const [recipe, setRecipe] = React.useState<RecipeDto | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<ApiError | null>(null);
    const [copySnackbarOpen, setCopySnackbarOpen] = React.useState(false);
    const [deleteOpen, setDeleteOpen] = React.useState(false);
    const [deleting, setDeleting] = React.useState(false);
    const [actionsAnchor, setActionsAnchor] = React.useState<HTMLElement | null>(null);
    const [textSizePercent, setTextSizePercent] = useRecipeTextSize();
    const actionsMenuId = React.useId();
    const closeActionsMenu = () => setActionsAnchor(null);

    const teamId: TeamId | null =
        isLoaded && isAuthenticated && activeTeamId ? activeTeamId : null;

    // Fetch recipe
    React.useEffect(() => {
        if (!teamId) return;

        setLoading(true);
        getRecipe(teamId, recipeId)
            .then((data) => {
                setRecipe(data);
                setError(null);
            })
            .catch((e) => {
                setError(
                    e?.api ?? {
                        code: 'unknown',
                        message: e?.message ?? tr("Unknown error"),
                    }
                );
            })
            .finally(() => setLoading(false));
    }, [teamId, recipeId]);

    // Handlers
    const handleEdit = () => {
        router.push(`/recipes/edit/${recipeId}`);
    };

    const confirmDelete = async () => {
        if (!teamId) return;
        setDeleting(true);
        try {
            await deleteRecipe(teamId, recipeId);

            queryClient.setQueryData<RecipeDto[] | undefined>(
                ['recipes', teamId],
                (prev) => prev?.filter((r) => r.id !== recipeId) ?? prev
            );

            queryClient.removeQueries({
                queryKey: ['recipes', 'detail', teamId, recipeId],
                exact: true,
            });

            await invalidateRecipesCache(queryClient);

            setDeleteOpen(false);
            router.push('/recipes');
        } catch (e: any) {
            setError(
                e?.api ?? {
                    code: 'unknown',
                    message: e?.message ?? tr("Unknown error"),
                }
            );
        } finally {
            setDeleting(false);
        }
    };

    const handleCopyRecipeJson = async () => {
        if (!recipe) return;
        try {
            await navigator.clipboard.writeText(JSON.stringify(recipe, null, 2));
            setCopySnackbarOpen(true);
        } catch {
            setError({
                code: 'clipboard',
                message: tr("Could not copy to clipboard."),
            });
        }
    };

    const handleToggleFavorite = async () => {
        if (!teamId || !recipe) return;

        try {
            const updated = await toggleRecipeFavorite(teamId, recipeId);
            setRecipe(updated);

            queryClient.setQueryData<RecipeDto | undefined>(
                ['recipes', 'detail', teamId, recipeId],
                updated
            );

            queryClient.setQueryData<RecipeDto[] | undefined>(
                ['recipes', teamId],
                (prev) =>
                    prev?.map((r) => (r.id === updated.id ? updated : r)) ?? prev
            );

            await invalidateRecipesCache(queryClient);
        } catch (e: any) {
            setError(
                e?.api ?? {
                    code: 'unknown',
                    message: e?.message ?? tr("Unknown error"),
                }
            );
        }
    };

    // Guards
    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 2, px: 1 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, px: 1 }}>
                <Paper sx={{ p: 1.5, maxWidth: 480 }}>
                    <Typography variant="subtitle2" sx={{
                        fontWeight: 600
                    }}>

                        {tr("Not available")}
                    </Typography>
                    <Typography
                        variant="body2"
                        sx={{
                            color: "text.secondary",
                            mt: 0.5
                        }}>

                        {tr("You need to be signed in with an active team to view recipes.")}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    if (!recipe) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, px: 1 }}>
                <Paper sx={{ p: 1.5, maxWidth: 480 }}>
                    <Typography variant="subtitle2" sx={{
                        fontWeight: 600
                    }}>

                        {tr("Recipe not found")}
                    </Typography>
                    {error && (
                        <Typography
                            variant="body2"
                            sx={{
                                color: "text.secondary",
                                mt: 0.5
                            }}>
                            {error.message}
                        </Typography>
                    )}
                    <Box sx={{ mt: 1 }}>
                        <Button size="small" variant="contained" onClick={() => router.push('/recipes')}>

                            {tr("Back to Recipes")}
                        </Button>
                    </Box>
                </Paper>
            </Box>
        );
    }

    // View
    const content = (
        <Stack spacing={{ xs: 0, md: 1 }}>
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', px: { xs: contentBodyInset, md: 0 } }}>
                <Typography
                    component="h1"
                    variant="body1"
                    sx={{
                        flex: 1,
                        minWidth: 0,
                        overflowWrap: 'anywhere',
                        lineHeight: 1.25,
                        fontWeight: { xs: 600, md: 400 },
                        py: { xs: 1, md: 0 },
                    }}
                >
                    {recipe.emoji ?? '📘'} {recipe.title}
                </Typography>
                <RecipeTextSizeControl percent={textSizePercent} onChange={setTextSizePercent} />
                <IconButton
                    id={`${actionsMenuId}-button`}
                    aria-label={tr("Actions for {0}", [recipe.title])}
                    aria-haspopup="menu"
                    aria-controls={actionsAnchor ? actionsMenuId : undefined}
                    aria-expanded={Boolean(actionsAnchor)}
                    onClick={(event) => setActionsAnchor(event.currentTarget)}
                    sx={{ flexShrink: 0 }}
                >
                    <SettingsIcon fontSize="small" />
                </IconButton>
            </Stack>

            {error && (
                <Alert severity="error" sx={{ py: 0, px: 1, my: { xs: 1, md: 0 }, '& .MuiAlert-message': { py: 0.5 } }}>
                    {error.message || tr("Something went wrong.")}
                </Alert>
            )}

            <Divider sx={{ display: { xs: 'block', md: 'none' } }} />

            <RecipeSection title={tr("Ingredients")} textSizePercent={textSizePercent}>
                {recipe.ingredients ?? ''}
            </RecipeSection>

            <Divider sx={{ display: { xs: 'block', md: 'none' } }} />

            <RecipeSection title={tr("Method")} textSizePercent={textSizePercent}>
                {recipe.method ?? ''}
            </RecipeSection>
        </Stack>
    );

    return (
        <Box
            sx={{
                mt: { xs: 0, md: 1 },
                width: '100%',
            }}
        >
            {content}
            <Menu
                anchorEl={actionsAnchor}
                open={Boolean(actionsAnchor)}
                onClose={closeActionsMenu}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ list: { id: actionsMenuId, 'aria-labelledby': `${actionsMenuId}-button` } }}
            >
                <MenuItem onClick={() => {
                    closeActionsMenu();
                    void handleCopyRecipeJson();
                }}>
                    <ListItemIcon><ContentCopyIcon fontSize="small" /></ListItemIcon>
                    <ListItemText>{tr("Copy recipe JSON")}</ListItemText>
                </MenuItem>
                <Divider component="li" />
                <MenuItem
                    role="menuitemcheckbox"
                    aria-checked={recipe.favorite}
                    onClick={() => {
                        closeActionsMenu();
                        void handleToggleFavorite();
                    }}
                >
                    <ListItemIcon>
                        {recipe.favorite ? (
                            <StarIcon fontSize="small" sx={{ color: '#ffb400' }} />
                        ) : (
                            <StarBorderIcon fontSize="small" />
                        )}
                    </ListItemIcon>
                    <ListItemText>{tr("Favorite")}</ListItemText>
                </MenuItem>
                <MenuItem onClick={() => {
                    closeActionsMenu();
                    handleEdit();
                }}>
                    <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
                    <ListItemText>{tr("Edit recipe")}</ListItemText>
                </MenuItem>
                <Divider component="li" />
                <MenuItem onClick={() => {
                    closeActionsMenu();
                    setDeleteOpen(true);
                }}>
                    <ListItemIcon><DeleteIcon fontSize="small" color="error" /></ListItemIcon>
                    <ListItemText>{tr("Delete recipe")}</ListItemText>
                </MenuItem>
                <Divider component="li" />
                <MenuItem onClick={() => {
                    closeActionsMenu();
                    router.push('/recipes');
                }}>
                    <ListItemIcon><ArrowBackIcon fontSize="small" /></ListItemIcon>
                    <ListItemText>{tr("Back to Recipes")}</ListItemText>
                </MenuItem>
            </Menu>
            <Snackbar
                open={copySnackbarOpen}
                autoHideDuration={2000}
                onClose={() => setCopySnackbarOpen(false)}
                message={tr("Recipe JSON copied")}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            />
            <ConfirmDialog
                open={deleteOpen}
                title={tr("Delete recipe?")}
                body={tr("This cannot be undone.")}
                loading={deleting}
                onCancel={() => {
                    if (!deleting) setDeleteOpen(false);
                }}
                onConfirm={() => void confirmDelete()}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}
