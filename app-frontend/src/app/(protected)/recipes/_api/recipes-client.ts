
import { API_BASE } from '@/lib/apiFetch';
import { moduleFetch } from '@/lib/api/moduleClient';
import type {
    CreateRecipeRequest,
    RecipeDto,
    RecipeId,
    TeamId,
    UpdateRecipeRequest,
} from '../_types/recipes-types';

export async function getRecipes(teamId: TeamId): Promise<RecipeDto[]> {
    return moduleFetch<RecipeDto[]>(`${API_BASE}/v1/recipes`);
}

export async function getRecipe(teamId: TeamId, recipeId: RecipeId): Promise<RecipeDto> {
    return moduleFetch<RecipeDto>(`${API_BASE}/v1/recipes/${recipeId}`);
}

export async function createRecipe(teamId: TeamId, payload: CreateRecipeRequest): Promise<RecipeDto> {
    return moduleFetch<RecipeDto>(`${API_BASE}/v1/recipes`, { method: 'POST', body: payload });
}

export async function updateRecipe(
    teamId: TeamId,
    recipeId: RecipeId,
    payload: UpdateRecipeRequest
): Promise<RecipeDto> {
    return moduleFetch<RecipeDto>(`${API_BASE}/v1/recipes/${recipeId}`, { method: 'PUT', body: payload });
}

export async function deleteRecipe(teamId: TeamId, recipeId: RecipeId): Promise<void> {
    await moduleFetch<void>(`${API_BASE}/v1/recipes/${recipeId}`, { method: 'DELETE' });
}

export async function toggleRecipeFavorite(teamId: TeamId, recipeId: RecipeId): Promise<RecipeDto> {
    return moduleFetch<RecipeDto>(`${API_BASE}/v1/recipes/${recipeId}/toggle-favorite`, { method: 'POST' });
}
