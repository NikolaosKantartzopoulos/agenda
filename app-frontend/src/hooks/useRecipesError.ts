import useApiError from '@/hooks/useApiError';
import { mapRecipesError, type RecipesUiError } from '@/lib/errors/recipesErrors';

export default function useRecipesError() {
    return useApiError<RecipesUiError>(mapRecipesError);
}
