'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import {
    Alert,
    Box,
    Button,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Paper,
    Stack,
    Typography,
    listItemButtonClasses,
    listItemClasses,
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import StarIcon from '@mui/icons-material/Star';

import { useRecipesHomePage } from './_hooks/useRecipesHomePage';
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SettingsIcon from '@mui/icons-material/Settings';
import { usePageSearchInputRef } from '@/components/PageSearchFocusHotkey';
import { useT } from '@/i18n/I18nProvider';
import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredBooleanPreference } from '@/lib/prefs/useStoredPreference';

export default function RecipesHomePage() {
    const t = useT();
    const {
        isLoaded,
        isAuthenticated,
        activeTeamId,
        recipes,
        searchTerm,
        setSearchTerm,
        loading,
        error,
        handleOpen,
        handleCreate,
        handleEdit,
        handleDelete,
        pendingDeleteId,
        cancelDelete,
        confirmDelete,
        deleteLoading,
        handleToggleFavorite,
    } = useRecipesHomePage();
    const pageSearchRef = usePageSearchInputRef();
    const [wrapRecipes, setWrapRecipes] = useStoredBooleanPreference(PREF_KEYS.recipesWrapEntries, false);
    const [layoutMenuAnchor, setLayoutMenuAnchor] = React.useState<HTMLElement | null>(null);
    const [actionsMenu, setActionsMenu] = React.useState<{
        anchorEl: HTMLElement;
        recipeId: string;
    } | null>(null);

    if (!isLoaded || loading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3, maxWidth: 480 }}>
                    <Typography variant="body1">{tr("Not available")}</Typography>
                    <Typography variant="body2" sx={{
                        color: "text.secondary"
                    }}>

                        {tr("You need to be signed in with an active team to view recipes.")}
                    </Typography>
                </Paper>
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1, px: 1, width: '100%' }}>
            <Box sx={{ width: '100%' }}>
                <Stack spacing={1}>
                    {/* header */}
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: 'stretch' }}
                    >
                        <SearchField
                            fullWidth
                            size="small"
                            sx={{ minWidth: 0 }}
                            slotProps={{ input: { sx: { flex: 1 } } }}
                            label={t('common.search')}
                            placeholder={t('common.search')}
                            value={searchTerm}
                            onValueChange={setSearchTerm}
                            inputRef={pageSearchRef}
                        />
                        <IconButton
                            aria-label={tr('Layout')}
                            aria-haspopup="menu"
                            aria-controls={layoutMenuAnchor ? 'recipes-layout-menu' : undefined}
                            aria-expanded={Boolean(layoutMenuAnchor)}
                            onClick={(event) => setLayoutMenuAnchor(event.currentTarget)}
                            sx={(theme) => ({
                                flexShrink: 0,
                                py: 0,
                                border: 1,
                                borderRadius: 1,
                                borderColor: theme.vars
                                    ? theme.alpha(theme.vars.palette.common.onBackground, 0.23)
                                    : theme.alpha(theme.palette.text.primary, 0.23),
                            })}
                        >
                            <MoreVertIcon fontSize="small" />
                        </IconButton>
                        <Button variant="contained" onClick={handleCreate} sx={{ flexShrink: 0, py: 0 }}>

                            {tr("Add")}
                        </Button>
                    </Stack>

                    {error && (
                        <Alert severity={error.severity ?? 'error'}>
                            {error.message || tr("Something went wrong while loading recipes.")}
                        </Alert>
                    )}

                    <List
                        dense
                        sx={{
                            bgcolor: 'background.paper',
                            borderRadius: 1,
                            ...(wrapRecipes && {
                                display: 'flex',
                                flexDirection: 'row',
                                flexWrap: 'wrap',
                                alignItems: 'flex-start',
                                gap: 0.5,
                            }),
                        }}
                    >
                        {recipes.length === 0 ? (
                            <Typography
                                variant="body2"
                                sx={{
                                    color: "text.secondary",
                                    fontSize: "0.8rem",
                                    p: 2
                                }}>

                                {tr("No recipes yet. Click &quot;Add&quot; to create your first one.")}
                            </Typography>
                        ) : (
                            recipes.map((r) => (
                                <ListItem
                                    key={r.id}
                                    disablePadding
                                    sx={wrapRecipes ? {
                                        width: 'fit-content',
                                        maxWidth: '100%',
                                        border: 1,
                                        borderColor: 'divider',
                                        borderRadius: 1,
                                        [`& > .${listItemButtonClasses.root}`]: {
                                            pr: 4.5,
                                            borderRadius: 'inherit',
                                        },
                                        [`& > .${listItemClasses.secondaryAction}`]: { right: 0.5 },
                                    } : undefined}
                                    secondaryAction={
                                        <IconButton
                                            edge={wrapRecipes ? false : 'end'}
                                            size="small"
                                            aria-label={tr("Actions for {0}", [r.title])}
                                            aria-haspopup="menu"
                                            aria-controls={actionsMenu?.recipeId === r.id ? 'recipe-actions-menu' : undefined}
                                            aria-expanded={actionsMenu?.recipeId === r.id ? 'true' : undefined}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActionsMenu({ anchorEl: e.currentTarget, recipeId: r.id });
                                            }}
                                        >
                                            <SettingsIcon fontSize="small" />
                                        </IconButton>
                                    }
                                >
                                    <ListItemButton onClick={() => handleOpen(r.id)} sx={{ pl: 0 }}>
                                        {/* Favorite toggle */}
                                        <IconButton
                                            size="small"
                                            sx={{ mr: wrapRecipes ? 0.5 : 1 }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleToggleFavorite(r.id);
                                            }}
                                        >
                                            {r.favorite ? (
                                                <StarIcon sx={{ color: '#ffb400' }} fontSize="small" />
                                            ) : (
                                                <StarBorderIcon fontSize="small" />
                                            )}
                                        </IconButton>

                                        {/* Title + emoji */}
                                        <ListItemText
                                            primary={
                                                <Stack direction="row" spacing={1} sx={{
                                                    alignItems: "center",
                                                    fontSize: "0.8rem"
                                                }}>
                                                    {r.emoji && (
                                                        <span style={{ fontSize: '1.1rem' }}>
                                        {r.emoji}
                                    </span>
                                                    )}
                                                    <span style={wrapRecipes ? { overflowWrap: 'anywhere' } : undefined}>
                                                        {r.title}
                                                    </span>
                                                </Stack>
                                            }
                                        />
                                    </ListItemButton>
                                </ListItem>
                            ))
                        )}
                    </List>
                </Stack>
            </Box>

            <Menu
                anchorEl={layoutMenuAnchor}
                open={Boolean(layoutMenuAnchor)}
                onClose={() => setLayoutMenuAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{ list: { id: 'recipes-layout-menu', 'aria-label': tr('Layout') } }}
            >
                <MenuItem
                    role="menuitemcheckbox"
                    aria-checked={wrapRecipes}
                    selected={wrapRecipes}
                    onClick={() => {
                        setWrapRecipes((previous) => !previous);
                        setLayoutMenuAnchor(null);
                    }}
                >
                    {tr('Wrap recipes into rows')}
                    {wrapRecipes && <CheckIcon fontSize="small" sx={{ ml: 2 }} />}
                </MenuItem>
            </Menu>

            <Menu
                id="recipe-actions-menu"
                anchorEl={actionsMenu?.anchorEl ?? null}
                open={Boolean(actionsMenu)}
                onClose={() => setActionsMenu(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            >
                <MenuItem onClick={() => {
                    if (!actionsMenu) return;
                    handleEdit(actionsMenu.recipeId);
                    setActionsMenu(null);
                }}>
                    <ListItemIcon><EditIcon fontSize="small" /></ListItemIcon>
                    <ListItemText>{tr("Edit")}</ListItemText>
                </MenuItem>
                <MenuItem onClick={() => {
                    if (!actionsMenu) return;
                    handleDelete(actionsMenu.recipeId);
                    setActionsMenu(null);
                }}>
                    <ListItemIcon><DeleteIcon fontSize="small" color="error" /></ListItemIcon>
                    <ListItemText>{tr("Delete")}</ListItemText>
                </MenuItem>
            </Menu>

            <ConfirmDialog
                open={!!pendingDeleteId}
                title={tr("Delete recipe?")}
                body={tr("This cannot be undone.")}
                loading={deleteLoading}
                onCancel={cancelDelete}
                onConfirm={() => void confirmDelete()}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}
