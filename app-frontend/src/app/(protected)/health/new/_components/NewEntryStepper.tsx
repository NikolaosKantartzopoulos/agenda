'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Button, Chip, Stack, Typography } from '@mui/material';
import { usePathname, useRouter } from 'next/navigation';

import { wizardDateLabel } from '../_utils/useWizardQuery';
import { wizardHref, type WizardQuery } from '../_utils/wizardParams';

export default function NewEntryStepper({
    steps,
    activeIndex,
    query,
}: {
    steps: string[];
    activeIndex: number;
    query: WizardQuery;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const isLanding = pathname === '/health/new' || pathname === '/health/new/';
    const isMeals = pathname === '/health/new/meals' || pathname === '/health/new/meals/';

    return (
        <Stack
            direction="row"
            useFlexGap
            sx={{
                flexWrap: 'wrap',
                gap: 1,
                alignItems: 'center',
                px: { xs: 1, sm: 2 },
                pt: { xs: 1.5, sm: 2 },
                pb: 0.5,
            }}
        >
            {steps.map((step, index) => (
                <Typography
                    key={`${step}-${index}`}
                    variant="caption"
                    sx={{
                        fontWeight: index === activeIndex ? 700 : 500,
                        color: index === activeIndex ? 'primary.main' : 'text.secondary',
                    }}
                >
                    {index + 1}. {step}
                </Typography>
            ))}
            {isLanding || isMeals ? null : (
                <Button
                    size="small"
                    variant="text"
                    onClick={() => router.push(wizardHref('/health/new', { date: query.date, mode: query.mode }))}
                    sx={{ px: 0, whiteSpace: 'nowrap' }}
                >
                    {tr("← Setup")}
                </Button>
            )}
            <Chip size="small" label={wizardDateLabel(query.date, query.mode)} sx={{ ml: 'auto' }} />
        </Stack>
    );
}
