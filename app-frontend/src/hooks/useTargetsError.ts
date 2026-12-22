import useApiError from '@/hooks/useApiError';
import { mapTargetsError, type TargetsUiError } from '@/lib/errors/targetsErrors';

export default function useTargetsError() {
    return useApiError<TargetsUiError>(mapTargetsError);
}
