import useApiError from '@/hooks/useApiError';
import { mapHealthError, type HealthUiError } from '@/lib/errors/healthErrors';

export default function useHealthError() {
    return useApiError<HealthUiError>(mapHealthError);
}
