'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Alert,
    Box,
    Button,
    Divider,
    IconButton,
    ListItemIcon,
    ListItemText,
    ListSubheader,
    Menu,
    MenuItem,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { useMeContext } from '@/contexts/me-context';
import { PREF_KEYS } from '@/lib/prefs/keys';
import { useStoredEnumPreference } from '@/lib/prefs/useStoredPreference';
import { deleteFoodEntry, listFoodEntries } from '../../../_api/health-client';
import { healthKeys } from '../../../_helpers/healthKeys';
import type { FoodEntryDto } from '../../../_types/health-types';
import FoodEntryLlmDialog from '../_components/FoodEntryLlmDialog';
import FoodNutritionUpdateDialog from '../_components/FoodNutritionUpdateDialog';
import { copyFoodEntryJson } from '../_utils/copyFoodEntryJson';
import { nutritionDetailFields } from '../_utils/foodEntryImport';

const FOOD_ENTRY_VIEW_MODES = ['cards', 'compact'] as const;

function downloadFoodEntries(entries: FoodEntryDto[]) {
    const payload = entries.map((entry) => ({
        title: entry.title,
        emoji: entry.emoji,
        notes: entry.notes ?? null,
        body: entry.body,
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'food-entries.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export default function ManageFoodEntriesPage() {
    const { isLoaded, isAuthenticated, activeTeamId } = useMeContext();

    if (!isLoaded) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3 }}>
                    <Typography>{tr("Sign in with an active team to manage food entries.")}</Typography>
                </Paper>
            </Box>
        );
    }

    return <FoodEntriesManager key={activeTeamId} teamId={activeTeamId} />;
}

function FoodEntriesManager({ teamId }: { teamId: string }) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [viewMode, setViewMode] = useStoredEnumPreference<(typeof FOOD_ENTRY_VIEW_MODES)[number]>(
        PREF_KEYS.healthFoodEntriesViewMode,
        'compact',
        FOOD_ENTRY_VIEW_MODES,
    );
    const [searchText, setSearchText] = React.useState('');
    const [actionsAnchor, setActionsAnchor] = React.useState<HTMLElement | null>(null);
    const [entryMenu, setEntryMenu] = React.useState<{ anchor: HTMLElement; uuid: string } | null>(null);
    const [deleteEntry, setDeleteEntry] = React.useState<FoodEntryDto | null>(null);
    const [llmEntry, setLlmEntry] = React.useState<FoodEntryDto | null>(null);
    const [nutritionEntries, setNutritionEntries] = React.useState<FoodEntryDto[] | null>(null);
    const entryMenuId = React.useId();

    const foodEntriesQuery = useQuery({
        queryKey: healthKeys.foodEntries(teamId),
        queryFn: ({ signal }) => listFoodEntries(teamId, { signal }),
    });
    const deleteMutation = useMutation({
        mutationFn: (uuid: string) => deleteFoodEntry(teamId, uuid),
        onSuccess: async (_, uuid) => {
            const listKey = healthKeys.foodEntries(teamId);
            await queryClient.cancelQueries({ queryKey: listKey });
            queryClient.setQueryData<FoodEntryDto[]>(listKey, (entries) =>
                entries?.filter((entry) => entry.uuid !== uuid)
            );
            queryClient.removeQueries({ queryKey: healthKeys.foodEntry(teamId, uuid), exact: true });
            await queryClient.invalidateQueries({ queryKey: listKey });
            toast.success(tr("Food entry deleted"));
            setDeleteEntry(null);
        },
    });

    const entries = foodEntriesQuery.data ?? [];
    const normalizedSearch = searchText.trim().toLowerCase();
    const filteredEntries = normalizedSearch
        ? entries.filter((entry) => `${entry.emoji} ${entry.title}`.toLowerCase().includes(normalizedSearch))
        : entries;
    const selectedEntry = filteredEntries.find((entry) => entry.uuid === entryMenu?.uuid);
    const entriesWithMissingNutrition = filteredEntries.filter((entry) =>
        nutritionDetailFields.some(({ key }) => entry.body.details?.[key] == null)
    );
    const nutritionValues = [
        { key: 'kcal', label: tr("Kcal") },
        { key: 'protein', label: tr("Protein") },
        { key: 'carbs', label: tr("Carbs") },
        { key: 'fat', label: tr("Fat") },
        { key: 'fiber', label: tr("Fiber") },
    ] as const;
    const downloadEntries = () => downloadFoodEntries(filteredEntries);
    const openNutritionDialog = () => setNutritionEntries(entriesWithMissingNutrition);
    const editEntry = (uuid: string) => router.push(`/health/meals/food-entries/${uuid}/edit`);
    const renderEntryCog = (entry: FoodEntryDto) => {
        const isOpen = selectedEntry?.uuid === entry.uuid;
        return (
            <IconButton
                aria-label={tr("Actions for {0}", [entry.title])}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                aria-controls={isOpen ? entryMenuId : undefined}
                onClick={(event) => setEntryMenu({ anchor: event.currentTarget, uuid: entry.uuid })}
                sx={{ flexShrink: 0 }}
            >
                <SettingsOutlinedIcon fontSize="small" />
            </IconButton>
        );
    };

    return (
        <Box sx={{ maxWidth: 1100, mx: 'auto', p: { xs: 1.5, sm: 2 } }}>
            <Stack spacing={2}>
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={1}
                    useFlexGap
                    sx={{ alignItems: { md: 'center' } }}
                >
                    <Stack
                        direction="row"
                        useFlexGap
                        spacing={1}
                        sx={{
                            flexWrap: { xs: 'wrap', md: 'nowrap' },
                            '& > .MuiButton-root': { flexGrow: { xs: 1, sm: 0 }, px: { xs: 1, sm: 2 } },
                        }}
                    >
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => router.push('/health/meals')}
                        >
                            {tr("Back to meals")}
                        </Button>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => router.push('/health/meals/food-entries/create')}
                            sx={{ display: { xs: 'inline-flex', md: 'none' } }}
                        >
                            {tr("Create")}
                        </Button>
                    </Stack>
                    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flex: 1, minWidth: 0 }}>
                        <SearchField
                            size="small"
                            label={tr("Search food")}
                            value={searchText}
                            onValueChange={setSearchText}
                            sx={{ flex: 1, minWidth: 0 }}
                        />
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => router.push('/health/meals/food-entries/create')}
                            sx={{ display: { xs: 'none', md: 'inline-flex' }, flexShrink: 0 }}
                        >
                            {tr("Create")}
                        </Button>
                        <IconButton
                            aria-label={tr("Actions")}
                            aria-haspopup="menu"
                            aria-expanded={Boolean(actionsAnchor)}
                            onClick={(event) => setActionsAnchor(event.currentTarget)}
                            sx={{
                                // Match the small outlined input's text height and vertical padding.
                                height: 'calc(1.4375em + 17px)',
                                aspectRatio: '1 / 1',
                                boxSizing: 'border-box',
                                flexShrink: 0,
                                p: 0,
                                border: 1,
                                borderColor: 'divider',
                                borderRadius: 1,
                            }}
                        >
                            <MoreVertIcon />
                        </IconButton>
                    </Stack>
                </Stack>

                <Menu
                    anchorEl={actionsAnchor}
                    open={Boolean(actionsAnchor)}
                    onClose={() => setActionsAnchor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    slotProps={{
                        list: { 'aria-label': tr("Actions") },
                        paper: {
                            sx: {
                                minWidth: 'min(210px, calc(100vw - 32px))',
                                maxWidth: 'calc(100vw - 32px)',
                                '& .MuiMenuItem-root': { whiteSpace: 'normal' },
                            },
                        },
                    }}
                >
                    <MenuItem
                        disabled={filteredEntries.length === 0}
                        onClick={() => {
                            setActionsAnchor(null);
                            downloadEntries();
                        }}
                    >
                        <ListItemIcon><FileDownloadOutlinedIcon fontSize="small" /></ListItemIcon>
                        <ListItemText>{tr("Download food entries")}</ListItemText>
                    </MenuItem>
                    <MenuItem
                        disabled={entriesWithMissingNutrition.length === 0}
                        onClick={() => {
                            setActionsAnchor(null);
                            openNutritionDialog();
                        }}
                    >
                        <ListItemIcon><AutoFixHighOutlinedIcon fontSize="small" /></ListItemIcon>
                        <ListItemText>{tr("Fill missing nutrition with an LLM")}</ListItemText>
                    </MenuItem>
                    <Divider />
                    <ListSubheader disableSticky>{tr("View mode")}</ListSubheader>
                    {FOOD_ENTRY_VIEW_MODES.map((mode) => (
                        <MenuItem
                            key={mode}
                            role="menuitemradio"
                            aria-checked={viewMode === mode}
                            selected={viewMode === mode}
                            onClick={() => {
                                setViewMode(mode);
                                setActionsAnchor(null);
                            }}
                        >
                            <ListItemIcon>{viewMode === mode && <CheckIcon fontSize="small" />}</ListItemIcon>
                            <ListItemText>{mode === 'cards' ? tr("Nutrition cards") : tr("Compact")}</ListItemText>
                        </MenuItem>
                    ))}
                </Menu>

                {foodEntriesQuery.isLoading ? <LoadingSpinner /> : null}
                {foodEntriesQuery.isError ? <Alert severity="error">{tr("Could not load food entries.")}</Alert> : null}

                {nutritionEntries && (
                    <FoodNutritionUpdateDialog
                        teamId={teamId}
                        entries={nutritionEntries}
                        onClose={() => setNutritionEntries(null)}
                    />
                )}

                <Menu
                    anchorEl={selectedEntry ? entryMenu?.anchor : null}
                    open={Boolean(selectedEntry)}
                    onClose={() => setEntryMenu(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    slotProps={{ list: { id: entryMenuId, 'aria-label': tr("Actions for {0}", [selectedEntry?.title ?? '']) } }}
                >
                    {selectedEntry && [
                        <MenuItem key="edit" onClick={() => {
                            setEntryMenu(null);
                            editEntry(selectedEntry.uuid);
                        }}>
                            <ListItemIcon><EditOutlinedIcon fontSize="small" /></ListItemIcon>
                            <ListItemText>{tr("Edit")}</ListItemText>
                        </MenuItem>,
                        <Divider key="edit-divider" />,
                        <MenuItem key="llm" onClick={() => {
                            setEntryMenu(null);
                            setLlmEntry(selectedEntry);
                        }}>
                            <ListItemIcon><AutoFixHighOutlinedIcon fontSize="small" /></ListItemIcon>
                            <ListItemText>{tr("Manage with LLM")}</ListItemText>
                        </MenuItem>,
                        <MenuItem key="copy" onClick={() => {
                            setEntryMenu(null);
                            void copyFoodEntryJson(selectedEntry);
                        }}>
                            <ListItemIcon><ContentCopyOutlinedIcon fontSize="small" /></ListItemIcon>
                            <ListItemText>{tr("Copy JSON")}</ListItemText>
                        </MenuItem>,
                        <Divider key="delete-divider" />,
                        <MenuItem key="delete" onClick={() => {
                            setEntryMenu(null);
                            deleteMutation.reset();
                            setDeleteEntry(selectedEntry);
                        }} sx={{ color: 'error.main' }}>
                            <ListItemIcon sx={{ color: 'inherit' }}><DeleteOutlinedIcon fontSize="small" /></ListItemIcon>
                            <ListItemText>{tr("Delete")}</ListItemText>
                        </MenuItem>,
                    ]}
                </Menu>
                {deleteEntry && (
                    <ConfirmDialog
                        open
                        title={tr("Delete {0}?", [deleteEntry.title])}
                        confirmLabel={tr("Delete")}
                        loading={deleteMutation.isPending}
                        error={deleteMutation.error?.message}
                        onCancel={() => setDeleteEntry(null)}
                        onConfirm={() => deleteMutation.mutate(deleteEntry.uuid)}
                    />
                )}
                {llmEntry && <FoodEntryLlmDialog teamId={teamId} entry={llmEntry} onClose={() => setLlmEntry(null)} />}

                {filteredEntries.length > 0 && viewMode === 'compact' && (
                    <Table
                        aria-label={tr("Food entries")}
                        size="small"
                        sx={{
                            display: { md: 'block' },
                            '& .MuiTableCell-root': { borderBottom: { md: 0 } },
                        }}
                    >
                        <TableBody sx={{ display: { md: 'flex' }, flexWrap: 'wrap', gap: 1 }}>
                            {filteredEntries.map((entry) => (
                                <TableRow
                                    key={entry.uuid}
                                    sx={{
                                        display: { md: 'flex' },
                                        alignItems: 'center',
                                        maxWidth: '100%',
                                        border: { md: 1 },
                                        borderColor: { md: 'divider' },
                                        borderRadius: { md: 1 },
                                        bgcolor: { md: 'background.paper' },
                                        '&:last-child > *': { borderBottom: 0 },
                                    }}
                                >
                                    <TableCell
                                        component="th"
                                        scope="row"
                                        sx={{ minWidth: 0, overflowWrap: 'anywhere', py: 0.5, pl: 1.5, pr: 0.5 }}
                                    >
                                        {entry.emoji} {entry.title}
                                    </TableCell>
                                    <TableCell align="right" sx={{ width: { xs: 40, md: 'auto' }, flexShrink: 0, p: 0 }}>
                                        {renderEntryCog(entry)}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
                {filteredEntries.length > 0 && viewMode === 'cards' && (
                    <Stack component="ul" useFlexGap spacing={1} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                        {filteredEntries.map((entry) => (
                            <Paper component="li" key={entry.uuid} variant="outlined" sx={{ p: 1.5 }}>
                                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                                    <Typography
                                        component="h2"
                                        variant="subtitle2"
                                        sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}
                                    >
                                        {entry.emoji} {entry.title}
                                    </Typography>
                                    {renderEntryCog(entry)}
                                </Stack>
                                <Box
                                    component="dl"
                                    sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, m: 0 }}
                                >
                                    {nutritionValues.map(({ key, label }) => (
                                        <Box key={key} sx={{ flex: '1 0 auto', maxWidth: '100%' }}>
                                            <Typography component="dt" variant="caption" sx={{ color: 'text.secondary' }}>
                                                {label}
                                            </Typography>
                                            <Typography component="dd" variant="body2" sx={{ m: 0 }}>
                                                {entry.body[key]}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Paper>
                        ))}
                    </Stack>
                )}
                {foodEntriesQuery.isSuccess && filteredEntries.length === 0 && (
                    <Paper sx={{ p: 1.5 }}>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            {tr("No food entries match the search.")}
                        </Typography>
                    </Paper>
                )}
            </Stack>
        </Box>
    );
}
