'use client';

import { Alert } from '@mui/material';
import type { UiError } from '@/hooks/useApiError';

type Props = {
    message?: string | null;
    error?: UiError | null;
    onClose?: () => void;
    dense?: boolean;
};

export default function ErrorBanner({ message, error, onClose, dense }: Props) {
    const text =
        message ??
        (error ? [error.title, error.description].filter(Boolean).join(' — ') : null);

    if (!text) return null;

    return (
        <Alert
            severity={error?.severity ?? 'error'}
            onClose={onClose}
            sx={{ mb: dense ? 1 : 2 }}
        >
            {text}
        </Alert>
    );
}
