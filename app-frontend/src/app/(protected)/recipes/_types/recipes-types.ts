export type RecipeId = string;
export type TeamId = string;

export type ApiError = {
    code: string;
    message: string;
    severity?: 'error' | 'warning' | 'info';
};

export type RecipeDto = {
    id: RecipeId;
    teamId: TeamId;

    title: string;
    ingredients: string | null;
    method: string | null;
    emoji: string | null;
    favorite: boolean;

    createdAt: string;
    updatedAt: string;
};

/** Create Recipe */
export type CreateRecipeRequest = {
    title: string;
    ingredients: string | null;
    method: string | null;
    emoji: string | null;
    favorite?: boolean | null;
};

/** Update Recipe */
export type UpdateRecipeRequest = {
    title: string;
    ingredients: string | null;
    method: string | null;
    emoji: string | null;
    favorite?: boolean | null;
};

/** Toggle Favorite */
export type ToggleFavoriteResponse = RecipeDto;

/** Delete returns 204 */
export type DeleteRecipeResponse = void;
