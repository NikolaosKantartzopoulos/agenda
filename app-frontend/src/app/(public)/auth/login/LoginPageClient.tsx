'use client';
import NextLink from 'next/link';
import Button from '@mui/material/Button';
import GitHubIcon from '@mui/icons-material/GitHub';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import LoginClient from './LoginClient';
import {
    Box,
    Container,
    Paper,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
    Fade,
} from '@mui/material';
import { apiFetch, API_BASE } from '@/lib/apiFetch';
import { safeNext } from '@/lib/auth/safeNext';
import LoadingSpinner from '@/components/LoadingSpinner';
import DemoLoginBottomHints from '@/components/demo/DemoLoginBottomHints';
import DemoLoginSecurityTourHint from '@/components/demo/DemoLoginSecurityTourHint';
import {
    DEMO_PERFORMANCE_STORY_FOCUS,
    DEMO_PERFORMANCE_STORY_GRADIENT,
    DEMO_PERFORMANCE_STORY_PULSE,
} from '@/components/demo/demoPerformanceStoryVisuals';
import {
    DEMO_STORY_PILL_LAYOUT,
    demoStoryPillLabelSx,
    demoStoryPillTriggerSx,
} from '@/components/demo/demoStoryPillStyles';
import { useI18n } from '@/i18n/I18nProvider';

type Props = {
    demoMode: boolean;
    sharedDemoLogin: { username: string; password: string } | null;
};

type SessionPhase = 'checking' | 'authenticated' | 'unauthenticated';

export default function LoginPageClient({ demoMode, sharedDemoLogin }: Props) {
    const { language, setLanguage } = useI18n();
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = safeNext(searchParams.get('next'));
    const [phase, setPhase] = React.useState<SessionPhase>('checking');
    React.useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const res = await apiFetch(`${API_BASE}/v1/auth/me/context`, {
                    method: 'GET',
                    cache: 'no-store',
                });
                if (cancelled) return;
                if (res.ok) {
                    setPhase('authenticated');
                    router.replace(redirectTo);
                    return;
                }
            } catch {
                // not signed in
            }

            if (!cancelled) setPhase('unauthenticated');
        })();

        return () => {
            cancelled = true;
        };
    }, [router, redirectTo]);

    if (phase !== 'unauthenticated') {
        return <LoadingSpinner size={28} sx={{ minHeight: '100dvh' }} />;
    }

    return (
        <Container
            maxWidth="sm"
            component="main"
            sx={{
                py: 6,
                pt: { md: 10, lg: 6 },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'stretch',
            }}
        >
            <Paper
                elevation={2}
                sx={{
                    p: 3,
                    width: '100%',
                    minHeight: 260,
                    display: 'grid',
                    placeItems: 'center',
                }}
            >
                <Fade in>
                    <Stack spacing={2} sx={{ width: '100%' }}>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography component="h1" variant="body1" sx={{ fontWeight: 700 }}>
                                {tr("Login")}
                            </Typography>
                            <DemoLoginSecurityTourHint demoMode={demoMode} />
                        </Stack>
                        {sharedDemoLogin && (
                            <Box
                                sx={{
                                    p: 2,
                                    bgcolor: 'action.selected',
                                    border: '1px solid',
                                    borderColor: 'primary.main',
                                    borderRadius: 2,
                                    overflowWrap: 'anywhere',
                                    '& code': { fontSize: '1.15em', fontWeight: 700 },
                                }}
                            >
                                <Typography variant="h6" component="h2" sx={{ fontWeight: 700, mb: 0.5 }}>
                                    {tr("Demo login")}
                                </Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, rowGap: 0.5 }}>
                                    <Typography>{tr("Username")} <code>{sharedDemoLogin.username}</code></Typography>
                                    <Typography>{tr("Password")} <code>{sharedDemoLogin.password}</code></Typography>
                                </Box>
                            </Box>
                        )}
                        <LoginClient redirectTo={redirectTo} />
                        {!demoMode && (
                            <Button component={NextLink} href="/auth/signup" variant="text">
                                {tr("Signup")}
                            </Button>
                        )}
                    </Stack>
                </Fade>
            </Paper>
            <DemoLoginBottomHints />
            <Box
                sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    alignItems: 'stretch',
                    gap: { xs: 1, sm: 1.5 },
                    alignSelf: 'center',
                    mt: { xs: 3, md: 0 },
                    position: { md: 'absolute' },
                    top: { md: 'calc(16px + env(safe-area-inset-top, 0px))' },
                    right: { md: 'calc(16px + env(safe-area-inset-right, 0px))' },
                }}
            >
                <ToggleButtonGroup
                    exclusive
                    value={language}
                    onChange={(_, nextLanguage) => {
                        if (nextLanguage === 'gr' || nextLanguage === 'en') setLanguage(nextLanguage);
                    }}
                    aria-label={tr("Device language")}
                    sx={{
                        borderRadius: 999,
                        minHeight: DEMO_STORY_PILL_LAYOUT.md.minHeight,
                        '& .MuiToggleButton-root': {
                            width: 'clamp(48px, 14vw, 56px)',
                            p: 0,
                            fontSize: '1.8rem',
                            lineHeight: 1,
                            '&.Mui-selected': { bgcolor: 'action.selected', borderColor: 'primary.main' },
                        },
                        '& .MuiToggleButtonGroup-firstButton': {
                            borderTopLeftRadius: '999px',
                            borderBottomLeftRadius: '999px',
                        },
                        '& .MuiToggleButtonGroup-lastButton': {
                            borderTopRightRadius: '999px',
                            borderBottomRightRadius: '999px',
                        },
                    }}
                >
                    <ToggleButton value="gr" aria-label="Ελληνικά" lang="el">
                        <span aria-hidden="true">🇬🇷</span>
                    </ToggleButton>
                    <ToggleButton value="en" aria-label="English" lang="en">
                        <span aria-hidden="true">🇬🇧</span>
                    </ToggleButton>
                </ToggleButtonGroup>
                <Button
                    href="https://github.com/NikolaosKantartzopoulos/agenda#readme"
                    variant="outlined"
                    startIcon={<GitHubIcon />}
                    sx={{
                        borderRadius: 999,
                        minHeight: DEMO_STORY_PILL_LAYOUT.md.minHeight,
                        textTransform: 'none',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {tr("Source code")}
                </Button>
                <Box
                    component="a"
                    href="/docs/index.html"
                    sx={demoStoryPillTriggerSx('md', {
                        gradient: DEMO_PERFORMANCE_STORY_GRADIENT,
                        pulse: DEMO_PERFORMANCE_STORY_PULSE,
                        focus: DEMO_PERFORMANCE_STORY_FOCUS,
                    })}
                >
                    <MenuBookOutlinedIcon sx={{ fontSize: DEMO_STORY_PILL_LAYOUT.md.icon, flexShrink: 0 }} />
                    <Box component="span" sx={demoStoryPillLabelSx('md')}>
                        {tr("Documentation")}
                    </Box>
                </Box>
            </Box>
        </Container>
    );
}
