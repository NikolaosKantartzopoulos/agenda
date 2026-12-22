import { format } from 'date-fns';
import { translate as tr } from '@/i18n/translate';

export const ISO_LOG_DATE = /^\d{4}-\d{2}-\d{2}$/;

export type WizardMode = 'insert' | 'update';
export type WizardFrom = 'llm' | 'json' | 'meals' | 'bike' | 'run';

export type WizardQuery = {
    date: string;
    mode: WizardMode;
    from?: WizardFrom;
};

export function parseWizardDate(value: string | null | undefined): string {
    if (value && ISO_LOG_DATE.test(value)) return value;
    return format(new Date(), 'yyyy-MM-dd');
}

export function parseWizardMode(value: string | null | undefined): WizardMode {
    return value === 'update' ? 'update' : 'insert';
}

export function parseWizardFrom(value: string | null | undefined): WizardFrom | undefined {
    if (value === 'llm' || value === 'json' || value === 'meals' || value === 'bike' || value === 'run') {
        return value;
    }
    return undefined;
}

export function wizardSearch(query: WizardQuery): string {
    const params = new URLSearchParams();
    params.set('date', query.date);
    params.set('mode', query.mode);
    if (query.from) params.set('from', query.from);
    return params.toString();
}

export function wizardHref(path: string, query: WizardQuery): string {
    return `${path}?${wizardSearch(query)}`;
}

export function resolveWizardSteps(
    pathname: string,
    from: WizardFrom | undefined
): { steps: string[]; activeIndex: number } {
    const isHr = pathname.includes('/hr-zones');
    const isBike = pathname.includes('/bike');
    const isRun = pathname.includes('/health/new/run');
    const isMeals = pathname.includes('/meals');
    const isLlm = pathname.includes('/llm');
    const isJson = pathname.includes('/json');
    const isLanding = pathname === '/health/new' || pathname === '/health/new/';

    if (isLanding) return { steps: [tr("Setup")], activeIndex: 0 };
    if (isLlm) return { steps: [tr("Setup"), 'LLM'], activeIndex: 1 };
    if (isJson) return { steps: [tr("Setup"), 'JSON'], activeIndex: 1 };

    if (isMeals) {
        if (from === 'run') {
            return { steps: [tr("Setup"), tr("Run"), tr("HR zones"), tr("Meals")], activeIndex: 3 };
        }
        if (from === 'bike' || from === 'llm' || from === 'json') {
            return { steps: [tr("Setup"), tr("Ride"), tr("HR zones"), tr("Meals")], activeIndex: 3 };
        }
        return { steps: [tr("Setup"), tr("Meals")], activeIndex: 1 };
    }

    if (isRun && isHr) {
        if (from === 'meals') return { steps: [tr("Setup"), tr("Meals"), tr("Run"), tr("HR zones")], activeIndex: 3 };
        return { steps: [tr("Setup"), tr("Run"), tr("HR zones")], activeIndex: 2 };
    }

    if (isRun) {
        if (from === 'meals') return { steps: [tr("Setup"), tr("Meals"), tr("Run"), tr("HR zones")], activeIndex: 2 };
        return { steps: [tr("Setup"), tr("Run"), tr("HR zones")], activeIndex: 1 };
    }

    if (isHr) {
        if (from === 'llm') return { steps: [tr("Setup"), 'LLM', tr("HR zones")], activeIndex: 2 };
        if (from === 'json') return { steps: [tr("Setup"), 'JSON', tr("HR zones")], activeIndex: 2 };
        if (from === 'meals') return { steps: [tr("Setup"), tr("Meals"), tr("Ride"), tr("HR zones")], activeIndex: 3 };
        return { steps: [tr("Setup"), tr("Ride"), tr("HR zones")], activeIndex: 2 };
    }

    if (isBike) {
        if (from === 'meals') return { steps: [tr("Setup"), tr("Meals"), tr("Ride"), tr("HR zones")], activeIndex: 2 };
        return { steps: [tr("Setup"), tr("Ride"), tr("HR zones")], activeIndex: 1 };
    }

    return { steps: [tr("Setup")], activeIndex: 0 };
}
