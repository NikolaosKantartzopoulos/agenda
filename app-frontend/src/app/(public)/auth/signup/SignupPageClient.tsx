'use client';
import { translate as tr } from '@/i18n/translate';
import { API_BASE } from '@/lib/apiFetch';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import SignupClient from './SignupClient';
import { Container, Paper, Stack, Typography, Box, Link as MUILink } from '@mui/material';
import NextLink from 'next/link';


export default function SignupPageClient() {
    const router = useRouter();

    React.useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                // Just check; DO NOT call refresh here
                const res = await fetch(`${API_BASE}/v1/auth/me/context`, {
                    method: 'GET',
                    credentials: 'include',
                    cache: 'no-store',
                });
                if (!cancelled && res.ok) {
                    router.replace('/');
                }
            } catch {
                // ignore → show signup
            }
        })();
        return () => { cancelled = true; };
    }, [router]);

    return (
        <Container maxWidth="sm" component="main" sx={{ py: 6, display: 'grid', placeItems: 'center' }}>
            <Paper elevation={2} sx={{ p: 3, width: '100%' }}>
                <Stack spacing={2}>
                    <Typography component="h1" variant="body1" sx={{
                        fontWeight: 700
                    }}>{tr("Signup")}</Typography>
                    <SignupClient />
                    <Box
                        sx={{
                            textAlign: "center",
                            mt: 1
                        }}>
                        <Typography variant="body2" component="span">{tr("Already have an account?")} </Typography>
                        <MUILink component={NextLink} href="/auth/login" underline="hover">{tr("Login!")}</MUILink>
                    </Box>
                </Stack>
            </Paper>
        </Container>
    );
}
