'use client';

import { translate as tr } from '@/i18n/translate';
import { useId, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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
    Stack,
    Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

import LoadingSpinner from '@/components/LoadingSpinner';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';
import { useMeContext } from '@/contexts/me-context';
import {
    deleteFoodEntry,
    getFoodEntry,
    listFoodEntries,
    updateFoodEntry,
} from '../../../../_api/health-client';
import { healthKeys } from '../../../../_helpers/healthKeys';
import type { UpsertFoodEntryRequest } from '../../../../_types/health-types';
import FoodEntryForm from '../../_components/FoodEntryForm';
import FoodEntryLlmDialog from '../../_components/FoodEntryLlmDialog';
import { copyFoodEntryJson } from '../../_utils/copyFoodEntryJson';

export default function EditFoodEntryPage() {
    const router = useRouter();
    const params = useParams<{ foodEntryId: string }>();
    const foodEntryId = params?.foodEntryId ?? '';
    const queryClient = useQueryClient();
    const { isLoaded, isAuthenticated, activeTeamId } = useMeContext();
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [llmOpen, setLlmOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const menuId = useId();

    const foodEntryQuery = useQuery({
        queryKey: activeTeamId && foodEntryId
            ? healthKeys.foodEntry(activeTeamId, foodEntryId)
            : ['health', 'food-entry', 'missing'],
        queryFn: ({ signal }) => getFoodEntry(activeTeamId ?? '', foodEntryId, { signal }),
        enabled: Boolean(isLoaded && isAuthenticated && activeTeamId && foodEntryId),
    });

    const invalidateFoodEntryCaches = async () => {
        if (activeTeamId) {
            await queryClient.fetchQuery({
                queryKey: healthKeys.foodEntries(activeTeamId),
                queryFn: () => listFoodEntries(activeTeamId),
                staleTime: 0,
            });
            if (foodEntryId) {
                await queryClient.invalidateQueries({ queryKey: healthKeys.foodEntry(activeTeamId, foodEntryId) });
            }
        }
    };

    const updateMutation = useMutation({
        mutationFn: (request: UpsertFoodEntryRequest) =>
            updateFoodEntry(activeTeamId ?? '', foodEntryId, request),
        onSuccess: async () => {
            await invalidateFoodEntryCaches();
            toast.success(tr("Food entry updated"));
            router.push('/health/meals/food-entries/manage');
        },
    });

    const deleteMutation = useMutation({
        mutationFn: () => deleteFoodEntry(activeTeamId ?? '', foodEntryId),
        onSuccess: async () => {
            await invalidateFoodEntryCaches();
            toast.success(tr("Food entry deleted"));
            router.push('/health/meals/food-entries/manage');
        },
    });

    if (!isLoaded || foodEntryQuery.isLoading) {
        return <LoadingSpinner centered sx={{ mt: 4 }} />;
    }

    if (!isAuthenticated || !activeTeamId) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                <Paper sx={{ p: 3 }}>
                    <Typography>{tr("Sign in with an active team to edit food entries.")}</Typography>
                </Paper>
            </Box>
        );
    }

    if (foodEntryQuery.isError || !foodEntryQuery.data) {
        return (
            <Box sx={{ maxWidth: 720, mx: 'auto', p: { xs: 1.5, sm: 2 } }}>
                <Alert severity="error">{tr("Food entry not found.")}</Alert>
            </Box>
        );
    }

    const entry = foodEntryQuery.data;
    const actionsLabel = tr("Actions for {0}", [entry.title]);

    return (
        <Box sx={{ maxWidth: 1100, mx: 'auto', p: { xs: 1.5, sm: 2 } }}>
            <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="h6">{tr("Edit food entry")}</Typography>
                    <Stack direction="row" spacing={1}>
                        <Button
                            variant="outlined"
                            startIcon={<ArrowBackIcon />}
                            onClick={() => router.push('/health/meals/food-entries/manage')}
                        >

                            {tr("Back to food entries")}
                        </Button>
                        <IconButton
                            aria-label={actionsLabel}
                            aria-haspopup="menu"
                            aria-expanded={Boolean(menuAnchor)}
                            aria-controls={menuAnchor ? menuId : undefined}
                            disabled={updateMutation.isPending || deleteMutation.isPending}
                            onClick={(event) => setMenuAnchor(event.currentTarget)}
                        >
                            <SettingsOutlinedIcon fontSize="small" />
                        </IconButton>
                    </Stack>
                </Stack>
                <Menu
                    anchorEl={menuAnchor}
                    open={Boolean(menuAnchor)}
                    onClose={() => setMenuAnchor(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    slotProps={{ list: { id: menuId, 'aria-label': actionsLabel } }}
                >
                    <MenuItem onClick={() => {
                        setMenuAnchor(null);
                        void copyFoodEntryJson(entry);
                    }}>
                        <ListItemIcon><ContentCopyOutlinedIcon fontSize="small" /></ListItemIcon>
                        <ListItemText>{tr("Copy JSON")}</ListItemText>
                    </MenuItem>
                    <MenuItem onClick={() => {
                        setMenuAnchor(null);
                        setLlmOpen(true);
                    }}>
                        <ListItemIcon><AutoFixHighOutlinedIcon fontSize="small" /></ListItemIcon>
                        <ListItemText>{tr("Edit with LLM")}</ListItemText>
                    </MenuItem>
                    <Divider component="li" />
                    <MenuItem onClick={() => {
                        setMenuAnchor(null);
                        deleteMutation.reset();
                        setDeleteOpen(true);
                    }} sx={{ color: 'error.main' }}>
                        <ListItemIcon sx={{ color: 'inherit' }}><DeleteOutlinedIcon fontSize="small" /></ListItemIcon>
                        <ListItemText>{tr("Delete")}</ListItemText>
                    </MenuItem>
                </Menu>
                {llmOpen && (
                    <FoodEntryLlmDialog teamId={activeTeamId} entry={entry} onClose={() => setLlmOpen(false)} />
                )}
                {deleteOpen && (
                    <ConfirmDialog
                        open
                        title={tr("Delete {0}?", [entry.title])}
                        confirmLabel={tr("Delete")}
                        loading={deleteMutation.isPending}
                        error={deleteMutation.error?.message}
                        onCancel={() => setDeleteOpen(false)}
                        onConfirm={() => deleteMutation.mutate()}
                    />
                )}
                <FoodEntryForm
                    initialEntry={entry}
                    expandNutritionDetails
                    submitLabel={tr("Save")}
                    saving={updateMutation.isPending}
                    onSubmit={async (request) => {
                        await updateMutation.mutateAsync(request);
                    }}
                />
            </Stack>
        </Box>
    );
}
