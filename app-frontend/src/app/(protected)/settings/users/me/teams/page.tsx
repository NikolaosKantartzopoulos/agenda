'use client';

import { translate as tr } from '@/i18n/translate';
import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useMeContext } from '@/contexts/me-context';
import { apiFetch, API_BASE } from '@/lib/apiFetch';
import useTeamErrors from '@/hooks/useTeamErrors';
import { fieldErrorFor } from '@/lib/errors/fieldErrorHelpers';
import { normalizeApiError } from '@/lib/errors/errorCore';
import { mapTeamError } from '@/lib/errors/teamErrors';
import { useT } from '@/i18n/I18nProvider';

import UserAvatar from '@/components/user/UserAvatar';
import EditableHeader from '@/components/forms/EditableHeader';
import ConfirmDialog from '@/components/feedback/ConfirmDialog';

import {
    Alert,
    Box,
    Card,
    CardContent,
    Typography,
    Stack,
    Divider,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Button,
    TextField,
    FormControl,
    InputLabel,
    Select as MUISelect,
    MenuItem,
    Chip,
} from '@mui/material';

type TeamRole = 'TEAM_ROLE_USER' | 'TEAM_ROLE_ADMIN';
type MembershipStatus = 'INVITED' | 'ACTIVE' | 'DECLINED' | 'REMOVED';

type TeamListItem = {
    teamId: string;
    teamName: string;
    role: TeamRole;
    status?: MembershipStatus;
};


/* helpers to render MUI chips */
function renderRoleChip(role: TeamRole) {
    const label = role === 'TEAM_ROLE_ADMIN' ? tr("Admin") : tr("User");
    const color: 'default' | 'primary' | 'secondary' = role === 'TEAM_ROLE_ADMIN' ? 'primary' : 'default';
    return <Chip size="small" label={label} color={color} variant={role === 'TEAM_ROLE_ADMIN' ? 'filled' : 'outlined'} />;
}

function teamSaveErrorMessage(err: unknown): string | null {
    const apiErr = err as { api?: Parameters<typeof normalizeApiError>[1]; message?: string; code?: string; status?: number; httpStatus?: number };
    const normalized =
        (err as { api?: ReturnType<typeof normalizeApiError> })?.api ??
        normalizeApiError(Number(apiErr?.httpStatus ?? apiErr?.status ?? 0), {
            code: apiErr?.code ?? 'unknown_error',
            message: apiErr?.message ?? tr("Could not update"),
        });
    const mapped = mapTeamError(normalized);
    const field = fieldErrorFor(mapped.fieldErrors, 'teamName');
    if (field) return field;
    return mapped.description ? `${mapped.title} — ${mapped.description}` : mapped.title;
}

function renderStatusChip(status: MembershipStatus) {
    const map: Record<MembershipStatus, { label: string; color: 'default' | 'success' | 'warning' | 'error' }> = {
        ACTIVE: { label: tr("Active"), color: 'success' },
        INVITED: { label: tr("Invited"), color: 'warning' },
        DECLINED: { label: tr("Declined"), color: 'error' },
        REMOVED: { label: tr("Removed"), color: 'error' },
    };
    const { label, color } = map[status];
    return <Chip size="small" label={label} color={color} variant="outlined" />;
}

export default function MyTeamsPage() {
    const { userContextData, refresh } = useMeContext();
    const t = useT();

    const { uiError, clearError, handleError } = useTeamErrors();
    const teamNameFieldError = fieldErrorFor(uiError?.fieldErrors, 'teamName');

    // state + handlers
    const [creating, setCreating] = useState(false);
    const [newTeamName, setNewTeamName] = useState('');
    const [acceptingId, setAcceptingId] = useState<string | null>(null);
    const [decliningId, setDecliningId] = useState<string | null>(null);
    const [inviteUsername, setInviteUsername] = useState('');
    const [inviteRole, setInviteRole] = useState<TeamRole>('TEAM_ROLE_USER');
    const [inviteNote, setInviteNote] = useState('');
    const [inviting, setInviting] = useState(false);
    const [switchingTeamId, setSwitchingTeamId] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [pendingDeleteTeam, setPendingDeleteTeam] = useState<{
        teamId: string;
        teamName: string;
    } | null>(null);

    function askDeleteTeam(teamId: string, teamName: string) {
        setPendingDeleteTeam({ teamId, teamName });
    }

    async function confirmDeleteTeam() {
        if (!pendingDeleteTeam) return;
        const { teamId } = pendingDeleteTeam;
        setDeletingId(teamId);
        try {
            await apiFetch(`${API_BASE}/v1/teams/${teamId}`, { method: 'DELETE' });
            toast.success(tr("Team deleted"));
            setPendingDeleteTeam(null);
            await refresh();
        } catch (e: any) {
            handleError(e);
        } finally {
            setDeletingId(null);
        }
    }

    const rawTeams = (userContextData?.currentUser?.teams ?? []) as TeamListItem[];
    const teams: TeamListItem[] = rawTeams.map((t) => ({ ...t, status: t.status ?? 'ACTIVE' }));

    const currentTeamId = userContextData?.currentTeam?.teamId ?? null;
    const currentTeamName = userContextData?.currentTeam?.teamName ?? null;
    const currentRole = userContextData?.currentTeam?.currentUserRole ?? 'TEAM_ROLE_USER';
    const isCurrentTeamAdmin = currentRole === 'TEAM_ROLE_ADMIN';

    const { activeTeams, invitedTeams, otherTeams } = useMemo(() => {
        const invited = teams.filter((t) => t.status === 'INVITED');
        const active = teams.filter((t) => t.status === 'ACTIVE');
        const others = teams.filter((t) => t.status && !['INVITED', 'ACTIVE'].includes(t.status!));
        const sortFn = (a: TeamListItem, b: TeamListItem) => {
            if (a.teamId === currentTeamId) return -1;
            if (b.teamId === currentTeamId) return 1;
            return a.teamName.localeCompare(b.teamName);
        };
        return {
            invitedTeams: invited.sort(sortFn),
            activeTeams: active.sort(sortFn),
            otherTeams: others.sort(sortFn),
        };
    }, [teams, currentTeamId]);

    async function makeActive(teamId: string) {
        if (teamId === currentTeamId) return;
        setSwitchingTeamId(teamId);
        try {
            await apiFetch(`${API_BASE}/v1/users/me/active-team`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ teamId }),
            });
            toast.success(tr("Active team updated"));
            await refresh();
        } catch (e: any) {
            handleError(e);
        } finally {
            setSwitchingTeamId(null);
        }
    }

    async function acceptInvite(teamId: string) {
        setAcceptingId(teamId);
        try {
            await apiFetch(`${API_BASE}/v1/teams/${teamId}/invites/accept`, { method: 'POST' });
            toast.success(tr("Invitation accepted"));
            await refresh();
        } catch (e: any) {
            handleError(e);
        } finally {
            setAcceptingId(null);
        }
    }

    async function declineInvite(teamId: string) {
        setDecliningId(teamId);
        try {
            await apiFetch(`${API_BASE}/v1/teams/${teamId}/invites/decline`, { method: 'POST' });
            toast.success(tr("Invitation declined"));
            await refresh();
        } catch (e: any) {
            handleError(e);
        } finally {
            setDecliningId(null);
        }
    }

    async function inviteToActiveTeam(e: React.FormEvent) {
        e.preventDefault();
        if (!currentTeamId) return;

        const username = inviteUsername.trim();
        if (!username) {
            toast.error(tr("Please enter a username to invite"));
            return;
        }

        try {
            setInviting(true);
            await apiFetch(`${API_BASE}/v1/teams/${currentTeamId}/invites`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username,
                    role: inviteRole,
                    note: inviteNote || undefined,
                }),
            });

            toast.success(tr("Invite sent"));
            setInviteUsername('');
            setInviteNote('');
            setInviteRole('TEAM_ROLE_USER');
        } catch (e: any) {
            handleError(e);
        } finally {
            setInviting(false);
        }
    }

    async function createTeam(e: React.FormEvent) {
        e.preventDefault();
        const name = newTeamName.trim();
        if (!name) {
            toast.error(tr("Please enter a team name"));
            return;
        }
        setCreating(true);
        clearError();
        try {
            await apiFetch(`${API_BASE}/v1/teams`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ teamName: name }),
            });
            setNewTeamName('');
            toast.success(tr("Team created"));
            await refresh();
        } catch (e: any) {
            handleError(e);
        } finally {
            setCreating(false);
        }
    }

    return (
        <Box component="main" sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
            <Box component="header" sx={{ mb: 2 }}>
                <Typography component="h1" variant="body1" sx={{ mb: 0.5 }}>

                    {tr("Teams")}
                </Typography>
                <Typography variant="body2" sx={{
                    color: "text.secondary"
                }}>

                    {tr("View your teams, accept invitations, set the active team, or create a new one.")}
                </Typography>
            </Box>
            {uiError && !teamNameFieldError && (
                <Alert
                    severity={uiError.severity}
                    onClose={clearError}
                    sx={{ mb: 2 }}
                >
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}
            {/* Active team card (with invite) */}
            <Card sx={{ mb: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <CardContent>
                    {userContextData?.currentTeam?.currentUserRole === 'TEAM_ROLE_ADMIN' ? (
                        <EditableHeader
                            level={2}
                            value={currentTeamName!}
                            updateUrl={`${API_BASE}/v1/teams/${currentTeamId}`}
                            method="PATCH"
                            paramName="teamName"
                            minLength={1}
                            maxLength={64}
                            onSaved={async () => { await refresh(); }}
                            mapSaveError={teamSaveErrorMessage}
                        />
                    ) : (
                        <Typography variant="body1" sx={{ mb: 1 }}>
                            {currentTeamName}
                        </Typography>
                    )}

                    {currentTeamId ? (
                        <>
                            <Stack
                                direction="row"
                                sx={{
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    py: 1
                                }}>
                                <Stack direction="row" spacing={1} sx={{
                                    alignItems: "center"
                                }}>
                                    {renderRoleChip(currentRole as TeamRole)}
                                    <Chip size="small" label={tr("Active")} />
                                </Stack>
                                <Typography variant="caption" sx={{
                                    color: "text.secondary"
                                }}>

                                    {tr("ID:")} <code>{currentTeamId}</code>
                                </Typography>
                            </Stack>

                            {isCurrentTeamAdmin && (
                                <Box sx={{ mt: 2 }}>
                                    <Typography variant="subtitle2" sx={{ mb: 1 }}>

                                        {tr("Invite a member")}
                                    </Typography>

                                    <Box
                                        component="form"
                                        onSubmit={inviteToActiveTeam}
                                        sx={{ display: 'grid', gridTemplateColumns: '1fr 180px 1fr auto', gap: 1 }}
                                    >
                                        <TextField
                                            placeholder={t('teams.usernamePlaceholder')}
                                            value={inviteUsername}
                                            onChange={(e) => setInviteUsername(e.currentTarget.value)}
                                            size="small"
                                        />
                                        <FormControl size="small">
                                            <InputLabel id="invite-role-label">{tr("Role")}</InputLabel>
                                            <MUISelect
                                                labelId="invite-role-label"
                                                label={tr("Role")}
                                                value={inviteRole}
                                                onChange={(e) => setInviteRole(e.target.value as TeamRole)}
                                            >
                                                <MenuItem value="TEAM_ROLE_USER">{tr("User")}</MenuItem>
                                                <MenuItem value="TEAM_ROLE_ADMIN">{tr("Admin")}</MenuItem>
                                            </MUISelect>
                                        </FormControl>
                                        <TextField
                                            placeholder={t('teams.inviteNotePlaceholder')}
                                            value={inviteNote}
                                            onChange={(e) => setInviteNote(e.currentTarget.value)}
                                            size="small"
                                        />
                                        <Button type="submit" variant="contained" disabled={inviting}>
                                            {inviting ? tr("Inviting…") : tr("Invite")}
                                        </Button>
                                    </Box>
                                </Box>
                            )}

                            {userContextData?.currentTeam?.teamMembers?.length ? (
                                <>
                                    <Divider sx={{ my: 2 }} />
                                    <Typography variant="subtitle2" sx={{ mb: 1 }}>

                                        {tr("Members")}
                                    </Typography>
                                    <List dense disablePadding>
                                        {userContextData.currentTeam.teamMembers.map((m) => {
                                            const status = (m.status ?? 'ACTIVE') as MembershipStatus;
                                            return (
                                                <ListItem
                                                    key={m.username}
                                                    sx={{ px: 0, py: 1, borderTop: '1px solid', borderColor: 'divider' }}
                                                    secondaryAction={
                                                        <Stack direction="row" spacing={1} sx={{
                                                            alignItems: "center"
                                                        }}>
                                                            {renderStatusChip(status)}
                                                            {renderRoleChip(m.role as TeamRole)}
                                                        </Stack>
                                                    }
                                                >
                                                    <Stack direction="row" spacing={1.5} sx={{
                                                        alignItems: "center"
                                                    }}>
                                                        <UserAvatar
                                                            displayName={m.displayName}
                                                            username={m.username}
                                                            primaryColorHex={m.primaryColorHex}
                                                            secondaryColorHex={m.secondaryColorHex}
                                                        />
                                                        <Box>
                                                            <Typography sx={{ fontWeight: 600 }}>
                                                                {m.displayName || m.username}
                                                            </Typography>
                                                            <Typography variant="caption" sx={{
                                                                color: "text.secondary"
                                                            }}>
                                                                {m.email || '—'} · {m.timezone}
                                                            </Typography>
                                                        </Box>
                                                    </Stack>
                                                </ListItem>
                                            );
                                        })}
                                    </List>
                                </>
                            ) : null}
                        </>
                    ) : (
                        <Typography
                            variant="body2"
                            sx={{
                                color: "text.secondary",
                                m: 0
                            }}>

                            {tr("No active team selected.")}
                        </Typography>
                    )}
                </CardContent>
            </Card>
            {/* Pending invitations */}
            {invitedTeams.length > 0 && (
                <Card sx={{ mb: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                    <CardContent>
                        <Typography variant="body1" sx={{ m: 0, fontSize: 18 }}>

                            {tr("Pending invitations")}
                        </Typography>
                        <List dense disablePadding sx={{ mt: 1 }}>
                            {invitedTeams.map((t) => (
                                <ListItem key={t.teamId} sx={{ px: 0 }}>
                                    <ListItemText
                                        primary={
                                            <Stack direction="row" spacing={1} sx={{
                                                alignItems: "center"
                                            }}>
                                                <Typography sx={{ fontWeight: 600 }}>{t.teamName}</Typography>
                                                {renderRoleChip(t.role)}
                                                <Chip size="small" label={tr("Invited")} />
                                            </Stack>
                                        }
                                    />
                                    <ListItemSecondaryAction>
                                        <Stack direction="row" spacing={1}>
                                            <Button
                                                variant="contained"
                                                disabled={acceptingId === t.teamId}
                                                onClick={() => acceptInvite(t.teamId)}
                                            >
                                                {acceptingId === t.teamId ? tr("Accepting…") : tr("Accept")}
                                            </Button>
                                            <Button
                                                variant="outlined"
                                                disabled={decliningId === t.teamId}
                                                onClick={() => declineInvite(t.teamId)}
                                            >
                                                {decliningId === t.teamId ? tr("Declining…") : tr("Decline")}
                                            </Button>
                                        </Stack>
                                    </ListItemSecondaryAction>
                                </ListItem>
                            ))}
                        </List>
                    </CardContent>
                </Card>
            )}
            {/* All teams (active + others) */}
            <Card sx={{ mb: 2, border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <CardContent>
                    <Typography variant="body1" sx={{ m: 0, fontSize: 18 }}>

                        {tr("Your teams")}
                    </Typography>

                    {activeTeams.length === 0 && otherTeams.length === 0 ? (
                        <Typography
                            variant="body2"
                            sx={{
                                color: "text.secondary",
                                m: 0,
                                mt: 0.5
                            }}>

                            {tr("You don’t belong to any team yet.")}
                        </Typography>
                    ) : (
                        <List dense disablePadding sx={{ mt: 1 }}>
                            {[...activeTeams, ...otherTeams].map((t) => {
                                const isActive = t.teamId === currentTeamId;
                                const isAdmin = t.role === 'TEAM_ROLE_ADMIN';
                                return (
                                    <ListItem key={t.teamId} sx={{ px: 0 }}>
                                        <ListItemText
                                            primary={
                                                <Stack direction="row" spacing={1} sx={{
                                                    alignItems: "center"
                                                }}>
                                                    <Typography sx={{ fontWeight: 600 }}>{t.teamName}</Typography>
                                                    {renderRoleChip(t.role)}
                                                    {isActive && <Chip size="small" label={tr("Active")} />}
                                                </Stack>
                                            }
                                        />
                                        <ListItemSecondaryAction>
                                            <Stack direction="row" spacing={1}>
                                                <Button
                                                    variant={isActive ? 'outlined' : 'contained'}
                                                    color={isActive ? 'inherit' : 'primary'}
                                                    disabled={isActive || switchingTeamId === t.teamId}
                                                    onClick={() => makeActive(t.teamId)}
                                                    title={isActive ? tr("Already active") : tr("Make active")}
                                                >
                                                    {switchingTeamId === t.teamId ? tr("Switching…") : isActive ? tr("Active") : tr("Make Active")}
                                                </Button>

                                                {isAdmin && (
                                                    <Button
                                                        variant="outlined"
                                                        color="error"
                                                        disabled={deletingId === t.teamId}
                                                        onClick={() => askDeleteTeam(t.teamId, t.teamName)}
                                                    >
                                                        {deletingId === t.teamId ? tr("Deleting…") : tr("Delete")}
                                                    </Button>
                                                )}
                                            </Stack>
                                        </ListItemSecondaryAction>
                                    </ListItem>
                                );
                            })}
                        </List>
                    )}
                </CardContent>
            </Card>
            {/* Create new team */}
            <Card sx={{ border: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
                <CardContent>
                    <Typography variant="body1" sx={{ mt: 0, fontSize: 18 }}>

                        {tr("Create a new team")}
                    </Typography>

                    <Box
                        component="form"
                        onSubmit={(e) => createTeam(e)}
                        sx={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 1, mt: 1 }}
                    >
                        <TextField
                            type="text"
                            placeholder={t('teams.teamNamePlaceholder')}
                            value={newTeamName}
                            onChange={(e) => {
                                setNewTeamName(e.currentTarget.value);
                                if (teamNameFieldError) clearError();
                            }}
                            size="small"
                            error={!!teamNameFieldError}
                            helperText={teamNameFieldError ?? ' '}
                        />
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={creating}
                            onClick={(e) => createTeam(e)}
                        >
                            {creating ? tr("Creating…") : tr("Create")}
                        </Button>
                    </Box>
                </CardContent>
            </Card>

            <ConfirmDialog
                open={!!pendingDeleteTeam}
                title={tr("Delete team?")}
                body={
                    pendingDeleteTeam
                        ? tr("Delete team “{0}”? This cannot be undone.", [pendingDeleteTeam.teamName])
                        : tr("This cannot be undone.")
                }
                loading={!!deletingId}
                onCancel={() => {
                    if (!deletingId) setPendingDeleteTeam(null);
                }}
                onConfirm={() => void confirmDeleteTeam()}
                confirmLabel={tr("Delete")}
            />
        </Box>
    );
}
