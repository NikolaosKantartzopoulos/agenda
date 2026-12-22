'use client';

import { Link, Typography } from '@mui/material';
import { translate as tr } from '@/i18n/translate';
import DemoTourExplainerButton from '@/components/demo/DemoTourExplainerButton';

export default function DemoLoginSecurityTourHint({ demoMode }: { demoMode: boolean }) {
    return (
        <DemoTourExplainerButton
            show
            compact
            storyVisual="security"
            label={tr("Security")}
            ariaLabel={tr("Security")}
            dialogTitle={tr("Security and secrets")}
        >
            <Typography variant="body2" sx={{ mb: 2 }}>
                {tr("The browser signs in through the same-origin API. The backend sets HttpOnly authentication cookies and checks access to team data on protected requests.")}
            </Typography>
            {demoMode && (
                <Typography variant="body2" sx={{ mb: 2 }}>
                    {tr("The demo account is shared and signup is disabled. Use sample data when trying the app.")}
                </Typography>
            )}
            <Link href="/docs/pages/security.html">
                {tr("Security &amp; auth")}
            </Link>
        </DemoTourExplainerButton>
    );
}
