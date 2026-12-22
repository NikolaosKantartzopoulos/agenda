import { translate as tr } from '@/i18n/translate';
import * as React from "react";
import {normalizeApiError, NormalizedApiError} from "@/lib/errors/errorCore";

/** A small, stable UI error contract that pages/components render. */
export type UiError = {
    title: string;
    description?: string;
    severity: "info" | "warning" | "error";
};

type MapFn<TUi extends UiError> = (err: NormalizedApiError) => TUi;

export default function useApiError<TUi extends UiError>(mapFn: MapFn<TUi>) {
    const [uiError, setUiError] = React.useState<TUi | null>(null);

    const clearError = React.useCallback(() => setUiError(null), []);

    const handleError = React.useCallback(
        (unknownErr: any) => {
            // use normalized err.api from apiFetch
            const normalized: NormalizedApiError =
                unknownErr?.api ??
                normalizeApiError(
                    // try to capture a status-like number if present
                    Number(unknownErr?.httpStatus ?? unknownErr?.status ?? 0),
                    {
                        code: unknownErr?.code ?? "unknown_error",
                        message: unknownErr?.message ?? tr("Unexpected error"),
                        meta: unknownErr?.meta,
                    }
                );

            setUiError(mapFn(normalized));
        },
        [mapFn]
    );

    return { uiError, setUiError, clearError, handleError };
}
