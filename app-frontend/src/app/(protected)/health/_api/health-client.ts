import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';
import type {
    ApiError,
    DailyLogDto,
    FoodEntryDto,
    FoodEntryNutritionUpdate,
    MacroRangeDto,
    TeamId,
    UpdateMacroRangesRequest,
    UpsertFoodEntryRequest,
    UserTargetsDto,
    UserTargetsRequest,
    Username,
} from '../_types/health-types';


function dailyLogsBase(_teamId: TeamId, _username: Username): string {
    return `${API_BASE}/v1/health/daily-logs`;
}

export async function listDailyLogs(
    teamId: TeamId,
    username: Username,
    from: string,
    to: string,
    opts?: { signal?: AbortSignal }
): Promise<DailyLogDto[]> {
    const params = new URLSearchParams({ from, to });
    return moduleFetch<DailyLogDto[]>(`${dailyLogsBase(teamId, username)}?${params}`, {
        signal: opts?.signal,
    });
}

export async function getDailyLog(
    teamId: TeamId,
    username: Username,
    logDate: string,
    opts?: { signal?: AbortSignal }
): Promise<DailyLogDto> {
    return moduleFetch<DailyLogDto>(
        `${dailyLogsBase(teamId, username)}/${encodeURIComponent(logDate)}`,
        { signal: opts?.signal }
    );
}

export async function createDailyLog(
    teamId: TeamId,
    username: Username,
    body: DailyLogDto
): Promise<DailyLogDto> {
    return moduleFetch<DailyLogDto>(dailyLogsBase(teamId, username), {
        method: 'POST',
        body,
    });
}

export async function updateDailyLog(
    teamId: TeamId,
    username: Username,
    logDate: string,
    body: DailyLogDto
): Promise<DailyLogDto> {
    return moduleFetch<DailyLogDto>(
        `${dailyLogsBase(teamId, username)}/${encodeURIComponent(logDate)}`,
        { method: 'PUT', body }
    );
}

export async function deleteDailyLog(
    teamId: TeamId,
    username: Username,
    logDate: string
): Promise<void> {
    await moduleFetch<void>(
        `${dailyLogsBase(teamId, username)}/${encodeURIComponent(logDate)}`,
        { method: 'DELETE' }
    );
}

function targetsBase(_teamId: TeamId, _username: Username): string {
    return `${API_BASE}/v1/health/targets`;
}

export async function getUserTargets(
    teamId: TeamId,
    username: Username,
    opts?: { signal?: AbortSignal }
): Promise<UserTargetsDto> {
    return moduleFetch<UserTargetsDto>(targetsBase(teamId, username), { signal: opts?.signal });
}

export async function upsertUserTargets(
    teamId: TeamId,
    username: Username,
    body: UserTargetsRequest
): Promise<UserTargetsDto> {
    return moduleFetch<UserTargetsDto>(targetsBase(teamId, username), {
        method: 'PUT',
        body,
    });
}

export async function listMacroRanges(opts?: { signal?: AbortSignal }): Promise<MacroRangeDto[]> {
    return moduleFetch<MacroRangeDto[]>(`${API_BASE}/v1/health/macro-ranges`, { signal: opts?.signal });
}

export async function replaceMacroRanges(
    body: UpdateMacroRangesRequest
): Promise<MacroRangeDto[]> {
    return moduleFetch<MacroRangeDto[]>(`${API_BASE}/v1/health/macro-ranges`, {
        method: 'PUT',
        body,
    });
}

function foodEntriesBase(_teamId: TeamId): string {
    return `${API_BASE}/v1/health/food-entries`;
}

export async function listFoodEntries(
    teamId: TeamId,
    opts?: { signal?: AbortSignal }
): Promise<FoodEntryDto[]> {
    return moduleFetch<FoodEntryDto[]>(foodEntriesBase(teamId), { signal: opts?.signal });
}

export async function getFoodEntry(
    teamId: TeamId,
    foodEntryId: string,
    opts?: { signal?: AbortSignal }
): Promise<FoodEntryDto> {
    return moduleFetch<FoodEntryDto>(
        `${foodEntriesBase(teamId)}/${encodeURIComponent(foodEntryId)}`,
        { signal: opts?.signal }
    );
}

export async function createFoodEntry(
    teamId: TeamId,
    body: UpsertFoodEntryRequest
): Promise<FoodEntryDto> {
    return moduleFetch<FoodEntryDto>(foodEntriesBase(teamId), {
        method: 'POST',
        body,
    });
}

export async function updateFoodEntry(
    teamId: TeamId,
    foodEntryId: string,
    body: UpsertFoodEntryRequest
): Promise<FoodEntryDto> {
    return moduleFetch<FoodEntryDto>(
        `${foodEntriesBase(teamId)}/${encodeURIComponent(foodEntryId)}`,
        { method: 'PUT', body }
    );
}

export async function fillFoodEntryNutrition(
    teamId: TeamId,
    updates: FoodEntryNutritionUpdate[],
): Promise<number> {
    return moduleFetch<number>(`${foodEntriesBase(teamId)}/nutrition-details`, {
        method: 'PATCH',
        body: { updates },
    });
}

export async function deleteFoodEntry(teamId: TeamId, foodEntryId: string): Promise<void> {
    await moduleFetch<void>(
        `${foodEntriesBase(teamId)}/${encodeURIComponent(foodEntryId)}`,
        { method: 'DELETE' }
    );
}

export const EXAMPLE_DAILY_LOG_JSON = `{
  "logDate": "2026-05-19",
  "weight": 85.5,
  "nutrition": {
    "caloriesConsumed": 1918,
    "fatGrams": 68.5,
    "proteinGrams": 94.2,
    "carbsGrams": 239.1,
    "fiberGrams": 34.8,
    "dietDescription": "Breakfast, lunch, dinner..."
  },
  "cycling": {
    "caloriesBurned": 709,
    "avgSpeed": 18.8,
    "maxSpeed": 46.3,
    "avgHr": 147,
    "maxHr": 170,
    "hrZones": { "z1": 20, "z2": 35, "z3": 30, "z4": 12, "z5": 3 },
    "movingTime": "00:48:10",
    "totalTime": "00:54:30",
    "distanceKm": 15.12,
    "elevationGain": 227,
    "caloriesPerMin": 10.39,
    "routeDescription": "Home - route - return"
  },
  "running": null
}`;
