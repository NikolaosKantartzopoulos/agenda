import useApiError from '@/hooks/useApiError';
import { mapNotesError, type NotesUiError } from '@/lib/errors/notesErrors';

export default function useNotesError() {
    return useApiError<NotesUiError>(mapNotesError);
}
