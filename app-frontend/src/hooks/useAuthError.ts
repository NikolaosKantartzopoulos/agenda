import useApiError from "@/hooks/useApiError";
import { mapAuthError, type AuthUiError } from "@/lib/errors/authErrors";

export default function useAuthError() {
    return useApiError<AuthUiError>(mapAuthError);
}
