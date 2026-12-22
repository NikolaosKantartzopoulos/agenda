'use client';

import { translate as tr } from '@/i18n/translate';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { apiFetch, API_BASE } from '@/lib/apiFetch';
import { useAuthGuard } from '@/hooks/useAuthGuard';

// MUI
import {
    Box,
    Card,
    CardContent,
    Chip,
    Divider,
    IconButton,
    List,
    ListItem,
    ListItemText,
    Stack,
    Typography,
    Link as MUILink,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import LoadingSpinner from '@/components/LoadingSpinner';

import UserAvatar from '@/components/user/UserAvatar';

// Types
type TeamRole = 'TEAM_ROLE_USER' | 'TEAM_ROLE_ADMIN';
type MembershipStatus = 'INVITED' | 'ACTIVE' | 'DECLINED' | 'REMOVED';

type CurrentUserDto = {
    username: string;
    displayName: string | null;
    email: string | null;
    timezone: string;
    primaryColorHex?: string | null;
    secondaryColorHex?: string | null;
};

type TeamMemberDto = CurrentUserDto & {
    role: TeamRole;
    status?: MembershipStatus;
};

type CurrentTeamDto = {
    teamId: string;
    teamName: string;
    currentUserRole: TeamRole;
    teamMembers: TeamMemberDto[];
};

type MeContextDto = {
    currentUser: CurrentUserDto;
    currentTeam?: CurrentTeamDto | null;
};


// helpers to render MUI chips (replace custom pills/badges)
function RoleChip({ role }: { role: TeamRole }) {
    const isAdmin = role === 'TEAM_ROLE_ADMIN';
    return (
        <Chip
            size="small"
            label={isAdmin ? tr("Admin") : tr("User")}
            color={isAdmin ? 'primary' : 'default'}
            variant={isAdmin ? 'filled' : 'outlined'}
        />
    );
}

function StatusChip({ status }: { status: MembershipStatus }) {
    const map: Record<MembershipStatus, { label: string; color: 'default' | 'success' | 'warning' | 'error' }> = {
        ACTIVE: { label: tr("Active"), color: 'success' },
        INVITED: { label: tr("Invited"), color: 'warning' },
        DECLINED: { label: tr("Declined"), color: 'error' },
        REMOVED: { label: tr("Removed"), color: 'error' },
    };
    const { label, color } = map[status];
    return <Chip size="small" label={label} color={color} variant="outlined" />;
}

export default function MePage() {
    useAuthGuard();

    const [data, setData] = useState<MeContextDto | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const res = await apiFetch(`${API_BASE}/v1/auth/me/context`);
                const json = (await res.json()) as MeContextDto;
                setData(json);
            } catch (err: any) {
                toast.error(err?.message ?? tr("Failed to load user info"));
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    if (loading) {
        return (
            <Box component="main" sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
                <LoadingSpinner />
            </Box>
        );
    }

    if (!data) {
        return (
            <Box component="main" sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
                <Typography variant="body2" sx={{ opacity: 0.7 }}>

                    {tr("No data.")}
                </Typography>
            </Box>
        );
    }

    const { currentUser, currentTeam } = data;

    return (
        <Box component="main" sx={{ p: { xs: 1, md: 3 }, maxWidth: 720, mx: 'auto' }}>
            <Box component="header" sx={{ mb: 2 }}>
                <Typography component="h1" variant="body1">{tr("Profile")}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>

                    {tr("Your profile and current team context")}
                </Typography>
            </Box>
            {/* User card */}
            <Card sx={{ mb: 2 }}>
                <CardContent>
                    <Stack
                        direction="row"
                        spacing={1.5}
                        sx={{
                            alignItems: "center",
                            mb: 1.5
                        }}>
                        <UserAvatar
                            displayName={currentUser.displayName}
                            username={currentUser.username}
                            primaryColorHex={currentUser.primaryColorHex}
                            secondaryColorHex={currentUser.secondaryColorHex}
                        />

                        <Box sx={{ flex: 1 }}>
                            <Stack
                                direction="row"
                                spacing={1}
                                sx={{
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    flexWrap: "wrap"
                                }}>
                                <Typography variant="body1" sx={{ fontWeight: 700 }}>
                                    {currentUser.displayName || currentUser.username}
                                </Typography>

                                <MUILink component={Link} href="/settings/users/me/update" underline="none">
                                    <IconButton size="small" aria-label={tr("Edit profile")}>
                                        <EditOutlinedIcon fontSize="small" />
                                    </IconButton>
                                </MUILink>
                            </Stack>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                @{currentUser.username}
                            </Typography>
                        </Box>
                    </Stack>

                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                            gap: 1.5,
                        }}
                    >
                        <Box>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>

                                {tr("Email")}
                            </Typography>
                            <Typography sx={{
                                fontWeight: 600
                            }}>{currentUser.email || '—'}</Typography>
                        </Box>
                        <Box>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>

                                {tr("Timezone")}
                            </Typography>
                            <Typography sx={{
                                fontWeight: 600
                            }}>{currentUser.timezone}</Typography>
                        </Box>
                    </Box>
                </CardContent>
            </Card>
            {/* Team card */}
            {currentTeam ? (
                <Card>
                    <CardContent>
                        <Typography variant="body1" sx={{ mb: 1 }}>

                            {tr("Selected Team:")} {currentTeam.teamName}
                        </Typography>
                        <Divider sx={{ mb: 1 }} />
                        <List dense disablePadding>
                            {currentTeam.teamMembers.map((m, idx) => (
                                <ListItem
                                    key={m.username}
                                    sx={{
                                        px: 0,
                                        py: 1,
                                        borderTop: idx === 0 ? 'none' : '1px solid',
                                        borderColor: 'divider',
                                    }}
                                    secondaryAction={
                                        <Stack direction="row" spacing={1} sx={{
                                            alignItems: "center"
                                        }}>
                                            <RoleChip role={m.role} />
                                            <StatusChip status={m.status ?? 'ACTIVE'} />
                                        </Stack>
                                    }
                                >
                                    <ListItemText
                                        primary={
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
                                                    <Typography sx={{ fontWeight: 600 }}>{m.displayName || m.username}</Typography>
                                                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                                        {m.email || '—'} · {m.timezone}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        }
                                    />
                                </ListItem>
                            ))}
                        </List>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent>
                        <Typography variant="body1" sx={{ mt: 0 }}>

                            {tr("Current Team")}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'text.secondary', m: 0 }}>

                            {tr("You don’t have an active team yet.")}
                        </Typography>
                    </CardContent>
                </Card>
            )}
        </Box>
    );
}
