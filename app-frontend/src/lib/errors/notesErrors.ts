import { translate as tr } from '@/i18n/translate';
import { mapValidationUiError, NormalizedApiError } from '@/lib/errors/errorCore';

export type NotesUiError = {
    title: string;
    description?: string;
    severity: 'info' | 'warning' | 'error';
    fieldErrors?: Record<string, string>;
};

const fallback = (e: NormalizedApiError): NotesUiError => ({
    title: tr("Request failed"),
    description: e.message || tr("Please try again."),
    severity: e.severity,
});

export function mapNotesError(err: NormalizedApiError): NotesUiError {
    const code = (err.code ?? 'unknown_error').toLowerCase();

    switch (code) {
        case 'validation_error':
            return mapValidationUiError(err);
        case 'note_not_found':
            return { title: tr("Note not found"), severity: 'info' };
        case 'folder_not_found':
            return { title: tr("Folder not found"), severity: 'info' };
        case 'folder_already_exists':
            return { title: tr("Folder already exists"), description: tr("Try a different name."), severity: 'warning' };
        default:
            return fallback(err);
    }
}
