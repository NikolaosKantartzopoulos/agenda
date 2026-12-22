'use client';

import { translate as tr } from '@/i18n/translate';
import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { apiFetch, API_BASE } from '@/lib/apiFetch';
import { useMeContext } from '@/contexts/me-context';
import { tzOptions } from '@/lib/time-utils/timezones';

// MUI
import {
    Box,
    Card,
    CardContent,
    Typography,
    Stack,
    TextField,
    Button,
    MenuItem,
} from '@mui/material';
import { useT } from '@/i18n/I18nProvider';
import type { UserPublicInfoDto } from '@/lib/api/v1/auth/auth-types';

type FormState = {
    displayName: string;
    timezone: string;
    primaryColorHex: string;
    secondaryColorHex: string;
};


export default function UserUpdatePage() {
    const t = useT();
    const router = useRouter();
    const { userContextData, setOptimisticUser, refresh } = useMeContext();

    const initial: FormState = useMemo(() => {
        const u = userContextData?.currentUser;
        return {
            displayName: (u?.displayName ?? '') as string,
            timezone: (u?.timezone ?? 'UTC') as string,
            primaryColorHex: (u?.primaryColorHex ?? '#1976d2') as string,
            secondaryColorHex: (u?.secondaryColorHex ?? '#ffffff') as string,
        };
    }, [userContextData]);

    const [state, setState] = useState<FormState>(initial);
    const [saving, setSaving] = useState(false);

    useEffect(() => setState(initial), [initial]);

    const onChange =
        <K extends keyof FormState>(key: K) =>
            (e: React.ChangeEvent<HTMLInputElement>) => {
                setState((s) => ({ ...s, [key]: e.target.value as FormState[K] }));
            };

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        try {
            await apiFetch(`${API_BASE}/v1/auth/me`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    displayName: state.displayName || null,
                    timezone: state.timezone || 'UTC',
                    primaryColorHex: state.primaryColorHex,
                    secondaryColorHex: state.secondaryColorHex,
                    fitnessActive: userContextData?.currentUser?.fitnessActive,
                } satisfies UserPublicInfoDto),
            });

            setOptimisticUser({
                displayName: state.displayName || null,
                timezone: state.timezone || 'UTC',
                primaryColorHex: state.primaryColorHex,
                secondaryColorHex: state.secondaryColorHex,
            });

            toast.success(tr("Profile updated"));
            await refresh();
            router.back();
        } catch (err: any) {
            toast.error(err?.message ?? tr("Failed to update profile"));
        } finally {
            setSaving(false);
        }
    }

    if (!userContextData?.currentUser) {
        return (
            <Box component="main" sx={{ p: { xs: 1, md: 3 }, maxWidth: 600, mx: 'auto' }}>
                <Typography sx={{
                    color: "text.secondary"
                }}>{tr("No user context.")}</Typography>
            </Box>
        );
    }

    return (
        <Box component="main" sx={{ p: { xs: 1, md: 3 }, maxWidth: 600, mx: 'auto' }}>
            <Box component="header" sx={{ mb: 2 }}>
                <Typography component="h1" variant="body1" sx={{ m: 0 }}>

                    {tr("Edit Profile")}
                </Typography>
                <Typography
                    variant="body2"
                    sx={{
                        color: "text.secondary",
                        mt: 0.5
                    }}>

                    {tr("Update your display name, timezone, and theme colors.")}
                </Typography>
            </Box>
            <Card component="form" onSubmit={onSubmit}>
                <CardContent>
                    <Stack spacing={2}>
                        <TextField
                            id="displayName"
                            name="displayName"
                            label={tr("Display name")}
                            value={state.displayName}
                            onChange={onChange('displayName')}
                            placeholder={t('settings.displayNamePlaceholder')}
                            autoComplete="name"
                            fullWidth
                        />

                        <TextField
                            id="timezone"
                            name="timezone"
                            label={tr("Timezone")}
                            select
                            value={state.timezone}
                            onChange={onChange('timezone')}
                            fullWidth
                        >
                            {(tzOptions as string[]).map((tz) => (
                                <MenuItem key={tz} value={tz}>
                                    {tz}
                                </MenuItem>
                            ))}
                        </TextField>

                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                            <TextField
                                id="primaryColorHex"
                                name="primaryColorHex"
                                label={tr("Primary color")}
                                type="color"
                                value={state.primaryColorHex}
                                onChange={onChange('primaryColorHex')}
                                sx={{ width: { xs: '100%', sm: 200 } }}
                            />
                            <TextField
                                id="secondaryColorHex"
                                name="secondaryColorHex"
                                label={tr("Secondary color")}
                                type="color"
                                value={state.secondaryColorHex}
                                onChange={onChange('secondaryColorHex')}
                                sx={{ width: { xs: '100%', sm: 200 } }}
                                slotProps={{
                                    htmlInput: { style: { padding: 4, height: 44} }
                                }}
                            />
                        </Stack>

                        <Stack direction="row" spacing={1} sx={{ pt: 1 }}>
                            <Button type="submit" variant="contained" disabled={saving} sx={{ minWidth: 140, height: 40 }}>
                                {saving ? tr("Saving…") : tr("Save changes")}
                            </Button>
                            <Button
                                type="button"
                                variant="outlined"
                                onClick={() => router.back()}
                                disabled={saving}
                                sx={{ minWidth: 120, height: 40 }}
                            >

                                {tr("Cancel")}
                            </Button>
                        </Stack>
                    </Stack>
                </CardContent>
            </Card>
        </Box>
    );
}
