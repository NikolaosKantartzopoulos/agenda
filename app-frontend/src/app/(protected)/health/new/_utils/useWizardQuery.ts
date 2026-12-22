'use client';

import { translate as tr } from '@/i18n/translate';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';

import { formatDisplayDate } from '../../_utils/dateHelpers';
import {
    parseWizardDate,
    parseWizardFrom,
    parseWizardMode,
    resolveWizardSteps,
    wizardHref,
    type WizardFrom,
    type WizardMode,
    type WizardQuery,
} from './wizardParams';

export function useWizardQuery(): WizardQuery {
    const searchParams = useSearchParams();
    return {
        date: parseWizardDate(searchParams.get('date')),
        mode: parseWizardMode(searchParams.get('mode')),
        from: parseWizardFrom(searchParams.get('from')),
    };
}

export function useWizardNavigation() {
    const router = useRouter();
    const query = useWizardQuery();

    const pushStep = React.useCallback(
        (path: string, patch?: Partial<WizardQuery>) => {
            router.push(wizardHref(path, { ...query, ...patch }));
        },
        [query, router]
    );

    return { query, pushStep, router };
}

export function wizardDateLabel(date: string, mode: WizardMode): string {
    return `${formatDisplayDate(date)} · ${mode === 'update' ? tr("Update") : tr("Insert")}`;
}

export function useWizardSteps(): { steps: string[]; activeIndex: number; from: WizardFrom | undefined } {
    const pathname = usePathname();
    const { from } = useWizardQuery();
    return { ...resolveWizardSteps(pathname, from), from };
}
