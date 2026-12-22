import { translate as tr } from '@/i18n/translate';
import {mapValidationUiError, NormalizedApiError} from "@/lib/errors/errorCore";

export type AuthUiError = {
    title: string;
    description?: string;
    severity: "info" | "warning" | "error";
    fieldErrors?: Record<string, string>;
};

export function mapAuthError(err: NormalizedApiError): AuthUiError {
    const code = (err.code ?? "unknown_error").toLowerCase();

    if (code === "validation_error") {
        return mapValidationUiError(err);
    }

    // treat both 401 and 403 as auth failures on login
    const isAuthStatus = err.httpStatus === 401 || err.httpStatus === 403;

    if (code === "auth_bad_credentials" || isAuthStatus) {
        return {
            title: tr("Bad credentials"),
            description: tr("Check your username and password. Don’t have an account? Sign up below."),
            severity: "warning",
        };
    }

    if (code.startsWith("auth_") || code.startsWith("refresh_")) {
        return {
            title: tr("Authentication error"),
            description: err.message || tr("Please try again."),
            severity: err.severity,
        };
    }

    return {
        title: tr("Login failed"),
        description: err.message || tr("Please try again."),
        severity: err.severity,
    };
}
