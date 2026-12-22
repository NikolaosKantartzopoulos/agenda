'use client';
import { translate as tr } from '@/i18n/translate';
import { API_BASE } from '@/lib/apiFetch';

import * as React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Alert, Button, MenuItem, Stack, TextField,
} from '@mui/material';
import { tzOptions } from '@/lib/time-utils/timezones';
import useAuthError from '@/hooks/useAuthError';
import { apiErrorPayloadFromBody } from '@/lib/errors/errorCore';
import type { SignupRequestDto } from '@/lib/api/v1/auth/auth-types';

type FormState = {
    username: string;
    displayName: string;
    email: string;
    password: string;
    timezone: string;
};


export default function SignupClient() {
    const router = useRouter();
    const [state, setState] = useState<FormState>({
        username: '',
        displayName: '',
        email: '',
        password: '',
        timezone: 'Europe/Athens',
    });
    const [submitting, setSubmitting] = useState(false);
    const [duplicateAccount, setDuplicateAccount] = useState<false | 'email' | 'username'>(false);
    const { uiError, clearError, handleError } = useAuthError();

    const onChange =
        (key: keyof FormState) =>
            (e: React.ChangeEvent<HTMLInputElement>) => {
                if (uiError) clearError();
                if (duplicateAccount) setDuplicateAccount(false);
                setState((s) => ({ ...s, [key]: e.target.value }));
            };

    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!state.username || !state.email || !state.password) {
            handleError({
                httpStatus: 400,
                code: 'validation_missing_fields',
                message: tr("Username, email, and password are required."),
                meta: undefined,
            } as any);
            return;
        }

        setSubmitting(true);
        clearError();
        setDuplicateAccount(false);

        try {
            const res = await fetch(`${API_BASE}/v1/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json, application/problem+json',
                },
                // no credentials needed; signup does not need to read/write cookies
                body: JSON.stringify({
                    username: state.username.trim(),
                    displayName: state.displayName.trim() || null,
                    email: state.email.trim(),
                    password: state.password,
                    timezone: state.timezone || 'UTC',
                } satisfies SignupRequestDto),
            });

            if (!res.ok) {
                const raw = await res.json().catch(() => ({}));
                const parsed = apiErrorPayloadFromBody(raw);
                const code = parsed.code;
                const message = parsed.message;
                const meta = parsed.meta;

                if (code === 'auth_email_exists') { setDuplicateAccount('email'); return; }
                if (code === 'auth_username_exists') { setDuplicateAccount('username'); return; }

                handleError({ httpStatus: res.status, code, message, meta });
                return;
            }

            // Success → go to login
            router.push('/auth/login');
        } catch (err: any) {
            handleError(err);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <Stack component="form" onSubmit={onSubmit} spacing={2}>
            {uiError && (
                <Alert severity={uiError.severity}>
                    <strong>{uiError.title}</strong>
                    {uiError.description ? <> — {uiError.description}</> : null}
                </Alert>
            )}

            <TextField
                label={tr("Username")}
                id="username"
                name="username"
                value={state.username}
                onChange={onChange('username')}
                required
                autoComplete="username"
                fullWidth
            />

            <TextField
                label={tr("Display name")}
                id="displayName"
                name="displayName"
                value={state.displayName}
                onChange={onChange('displayName')}
                autoComplete="name"
                fullWidth
            />

            <TextField
                label={tr("Email")}
                id="email"
                name="email"
                type="email"
                value={state.email}
                onChange={onChange('email')}
                required
                autoComplete="email"
                fullWidth
            />

            <TextField
                label={tr("Password")}
                id="password"
                name="password"
                type="password"
                value={state.password}
                onChange={onChange('password')}
                required
                autoComplete="new-password"
                fullWidth
            />

            <TextField
                label={tr("Timezone")}
                id="timezone"
                name="timezone"
                select
                value={state.timezone}
                onChange={onChange('timezone')}
                fullWidth
            >
                {tzOptions.map((tz) => (
                    <MenuItem key={tz} value={tz}>{tz}</MenuItem>
                ))}
            </TextField>

            <Button type="submit" variant="contained" disabled={submitting} sx={{ height: 44 }}>
                {submitting ? tr("Creating…") : tr("Create account")}
            </Button>

            {duplicateAccount && (
                <Alert
                    severity="info"
                    variant="outlined"
                    action={
                        <Button color="inherit" size="small" onClick={() => router.push('/auth/login')}>

                            {tr("Login")}
                        </Button>
                    }
                >
                    {duplicateAccount === 'email'
                        ? tr("An account with this email already exists.")
                        : tr("An account with this username already exists.")}
                </Alert>
            )}
        </Stack>
    );
}
