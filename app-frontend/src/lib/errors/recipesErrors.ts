import { translate as tr } from '@/i18n/translate';
import { mapValidationUiError, NormalizedApiError } from '@/lib/errors/errorCore';

export type RecipesUiError = {
    title: string;
    description?: string;
    severity: 'info' | 'warning' | 'error';
    fieldErrors?: Record<string, string>;
};

const fallback = (e: NormalizedApiError): RecipesUiError => ({
    title: tr("Request failed"),
    description: e.message || tr("Please try again."),
    severity: e.severity,
});

export function mapRecipesError(err: NormalizedApiError): RecipesUiError {
    const code = (err.code ?? 'unknown_error').toLowerCase();

    switch (code) {
        case 'validation_error':
            return mapValidationUiError(err);
        case 'recipe_not_found':
            return { title: tr("Recipe not found"), severity: 'info' };
        default:
            return fallback(err);
    }
}
