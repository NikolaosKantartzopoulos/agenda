import { translate as tr } from '@/i18n/translate';
import { mapValidationUiError, NormalizedApiError } from '@/lib/errors/errorCore';

const DISPLAY_NAME_IN_USE = { get displayName() { return tr("This name is already in use."); } };

export type ShoppingUiError = {
    title: string;
    description?: string;
    severity: 'info' | 'warning' | 'error';
    fieldErrors?: Record<string, string>;
};

const fallback = (e: NormalizedApiError): ShoppingUiError => ({
    title: tr("Request failed"),
    description: e.message || tr("Please try again."),
    severity: e.severity,
});

export function mapShoppingError(err: NormalizedApiError): ShoppingUiError {
    const code = (err.code ?? 'unknown_error').toLowerCase();

    switch (code) {
        case 'validation_error':
            return mapValidationUiError(err);

        case 'category_not_found':
            return { title: tr("Category not found"), severity: 'info' };
        case 'category_already_exists':
            return {
                title: tr("Category already exists"),
                description: tr("Try a different name."),
                severity: 'warning',
                fieldErrors: DISPLAY_NAME_IN_USE,
            };
        case 'subcategory_not_found':
            return { title: tr("Subcategory not found"), severity: 'info' };
        case 'subcategory_already_exists':
            return {
                title: tr("Subcategory already exists"),
                description: tr("Try a different name in this category."),
                severity: 'warning',
                fieldErrors: DISPLAY_NAME_IN_USE,
            };
        case 'item_not_found':
            return { title: tr("Item not found"), severity: 'info' };
        case 'item_already_exists':
            return {
                title: tr("Item already exists"),
                description: tr("Try a different name in this subcategory."),
                severity: 'warning',
                fieldErrors: DISPLAY_NAME_IN_USE,
            };
        case 'validation_team_id_mismatch':
            return { title: tr("Team mismatch"), severity: 'warning' };
        case 'active_team_not_set':
            return { title: tr("No active team"), description: tr("Choose a team to continue."), severity: 'warning' };
        case 'data_integrity':
            return {
                title: tr("Conflict with existing data"),
                description: err.message || tr("This change conflicts with data that was updated elsewhere."),
                severity: 'warning',
            };
        case 'concurrent_update':
            return {
                title: tr("Shopping data was updated elsewhere"),
                description: tr("Refresh the page and try again."),
                severity: 'warning',
            };
        default:
            return fallback(err);
    }
}
