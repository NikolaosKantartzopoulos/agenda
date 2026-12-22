'use client';
import { translate as tr } from '@/i18n/translate';
import { API_BASE } from '@/lib/apiFetch';

import * as React from 'react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Alert, Button, Stack, TextField } from '@mui/material';
import { apiErrorPayloadFromBody } from '@/lib/errors/errorCore';
import type { LoginRequestDto } from '@/lib/api/v1/auth/auth-types';


type Props = {
    redirectTo?: string;
};

export default function LoginClient({ redirectTo = '/' }: Props) {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        const form = new FormData(e.currentTarget);
        const username = String(form.get('username') || form.get('email') || '').trim();
        const password = String(form.get('password') || '');

        if (!username || !password) {
            setError(tr("Please enter both username and password."));
            setIsSubmitting(false);
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/v1/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json, application/problem+json',
                },
                credentials: 'include', // required so Set-Cookie is stored
                body: JSON.stringify({ username, password } satisfies LoginRequestDto),
            });

            if (!res.ok) {
                if (res.status === 401) toast.error(tr("Invalid username or password. Please try again."));
                let msg = tr("Login failed (HTTP {0}).", [res.status]);
                try {
                    const data = await res.json();
                    msg = apiErrorPayloadFromBody(data).message || msg;
                } catch {
                    const txt = await res.text();
                    if (txt) msg = txt;
                }
                throw new Error(msg);
            }

            router.replace(redirectTo);
        } catch (err) {
            setError(err instanceof Error ? err.message : tr("Unexpected error during login."));
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Stack component="form" onSubmit={handleSubmit} spacing={2}>
            <TextField label={tr("Username")} id="username" name="username" type="text" autoComplete="username" required fullWidth />
            <TextField label={tr("Password")} id="password" name="password" type="password" autoComplete="current-password" required fullWidth />
            {error && <Alert severity="error" variant="outlined">{error}</Alert>}
            <Button type="submit" variant="contained" disabled={isSubmitting} sx={{ height: 44 }}>
                {isSubmitting ? tr("Logging in…") : tr("Login")}
            </Button>
        </Stack>
    );
}
