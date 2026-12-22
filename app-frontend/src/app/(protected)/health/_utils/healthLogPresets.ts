import type { DailyLogDto } from '../_types/health-types';
import { healthActions } from './healthUiLabels';

function formatPresetJson(logDate: string, payload: Omit<DailyLogDto, 'logDate'>): string {
    return JSON.stringify({ logDate, ...payload }, null, 2);
}

/** 3500+ kcal — surplus tier (pizza, pasta, delivery). */
export function buildTerribleDayLogJson(logDate: string): string {
    return formatPresetJson(logDate, {
        weight: null,
        nutrition: {
            caloriesConsumed: 3520,
            fatGrams: 138,
            proteinGrams: 135,
            carbsGrams: 435,
            fiberGrams: 22,
            dietDescription:
                'Πρωινό: Γάλα, Βρώμη, Chia, Goji, Καρύδια, Ψωμί με Ταχίνι/Μέλι, 1 Αυγό & 125γρ Ασπράδι αυγού | Μεσημεριανό: 1 ολόκληρη Πίτσα special και σκορδόψωμο | Σνακ: 1 κομμάτι Πάστα σοκολατίνα | Βραδινό: Γιαούρτι Fage 5% 200γρ με 1κσ μέλι.',
        },
        cycling: null,
    });
}

/** ~2500 kcal — surplus tier, elevated but not catastrophic. */
export function buildBadDayLogJson(logDate: string): string {
    return formatPresetJson(logDate, {
        weight: null,
        nutrition: {
            caloriesConsumed: 2510,
            fatGrams: 92,
            proteinGrams: 138,
            carbsGrams: 282,
            fiberGrams: 26.5,
            dietDescription:
                'Πρωινό: Γάλα, Βρώμη, Chia, Goji, Καρύδια, Ψωμί με Ταχίνι/Μέλι, 1 Αυγό & 125γρ Ασπράδι αυγού | Μεσημεριανό: Burger με πατάτες τηγανητές στο σπίτι | Βραδινό: Γιαούρτι Fage 5% 200γρ με 1κσ μέλι.',
        },
        cycling: null,
    });
}

/** ~2100 kcal — maintenance tier, home-cooked balance. */
export function buildBalancedDayLogJson(logDate: string): string {
    return formatPresetJson(logDate, {
        weight: null,
        nutrition: {
            caloriesConsumed: 2100,
            fatGrams: 68,
            proteinGrams: 128,
            carbsGrams: 242,
            fiberGrams: 34.8,
            dietDescription:
                'Πρωινό: Γάλα, Βρώμη, Chia, Goji, Καρύδια, Ψωμί με Ταχίνι/Μέλι, 1 Αυγό & 125γρ Ασπράδι αυγού | Μεσημεριανό: Φακές ή Φασολάκια, 100γρ Cottage Cheese, Τόνος σε νερό, 1 φέτα Ψωμί ολικής | Βραδινό: Γιαούρτι Fage 5% 200γρ με 1κσ μέλι.',
        },
        cycling: null,
    });
}

/** ~1800 kcal — low tier, controlled deficit. */
export function buildGoodDayLogJson(logDate: string): string {
    return formatPresetJson(logDate, {
        weight: null,
        nutrition: {
            caloriesConsumed: 1810,
            fatGrams: 54,
            proteinGrams: 132,
            carbsGrams: 198,
            fiberGrams: 31,
            dietDescription:
                'Πρωινό: Γάλα, Βρώμη, Chia, Goji, Καρύδια, Ψωμί με Ταχίνι/Μέλι, 1 Αυγό & 125γρ Ασπράδι αυγού | Μεσημεριανό: 200γρ Κοτόπουλο στήθος σχάρας, Μπρόκολο ατμού, 1 μικρή Βραστή πατάτα | Βραδινό: Γιαούρτι Fage 5% 200γρ με 1κσ μέλι.',
        },
        cycling: null,
    });
}

/** ~2250 kcal + ~1h ride — high tier, training day. */
export function buildExcellentDayLogJson(logDate: string): string {
    return formatPresetJson(logDate, {
        weight: null,
        nutrition: {
            caloriesConsumed: 2250,
            fatGrams: 72,
            proteinGrams: 145,
            carbsGrams: 255,
            fiberGrams: 36.5,
            dietDescription:
                'Πρωινό: Γάλα, Βρώμη, Chia, Goji, Καρύδια, Ψωμί με Ταχίνι/Μέλι, 1 Αυγό & 125γρ Ασπράδι αυγού | Μεσημεριανό: Τσιπούρα ή Λαβράκι σχάρας, Καστανό ρύζι, Χόρτα με λίγο ελαιόλαδο | Βραδινό: Γιαούρτι Fage 5% 200γρ με 1κσ μέλι.',
        },
        cycling: {
            caloriesBurned: 724,
            avgSpeed: 16.9,
            maxSpeed: 46.6,
            avgHr: 140,
            maxHr: 166,
            hrZones: null,
            movingTime: '00:53:00',
            totalTime: '00:56:19',
            distanceKm: 14.95,
            elevationGain: 214,
            caloriesPerMin: 13.66,
            routeDescription: 'Σπίτι - Γλαύκος*',
        },
    });
}

export type DayLogPresetId = 'terrible' | 'bad' | 'balanced' | 'good' | 'excellent';

const presetButtonSx = {
    terrible: {
        bgcolor: '#1a1a1a',
        color: '#fff',
        borderColor: '#1a1a1a',
        '&:hover': { bgcolor: '#333', borderColor: '#333' },
    },
    bad: {
        bgcolor: '#c62828',
        color: '#fff',
        borderColor: '#c62828',
        '&:hover': { bgcolor: '#b71c1c', borderColor: '#b71c1c' },
    },
    balanced: {
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderColor: 'divider',
        '&:hover': { bgcolor: 'action.hover', borderColor: 'text.secondary' },
    },
    good: {
        bgcolor: '#2e7d32',
        color: '#fff',
        borderColor: '#2e7d32',
        '&:hover': { bgcolor: '#256529', borderColor: '#256529' },
    },
    excellent: {
        bgcolor: '#1b5e20',
        color: '#fff',
        borderColor: '#1b5e20',
        '&:hover': { bgcolor: '#2e7d32', borderColor: '#2e7d32' },
    },
} as const;

export const DAY_LOG_PRESETS: ReadonlyArray<{
    id: DayLogPresetId;
    label: string;
    build: (logDate: string) => string;
    buttonSx: (typeof presetButtonSx)[DayLogPresetId];
}> = [
    { id: 'terrible', label: healthActions.terribleDay, build: buildTerribleDayLogJson, buttonSx: presetButtonSx.terrible },
    { id: 'bad', label: healthActions.badDay, build: buildBadDayLogJson, buttonSx: presetButtonSx.bad },
    { id: 'balanced', label: healthActions.balancedDay, build: buildBalancedDayLogJson, buttonSx: presetButtonSx.balanced },
    { id: 'good', label: healthActions.goodDay, build: buildGoodDayLogJson, buttonSx: presetButtonSx.good },
    { id: 'excellent', label: healthActions.excellentDay, build: buildExcellentDayLogJson, buttonSx: presetButtonSx.excellent },
];
