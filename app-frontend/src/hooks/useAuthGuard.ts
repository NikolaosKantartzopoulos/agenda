'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, API_BASE } from '@/lib/apiFetch';

export function useAuthGuard() {
    const router = useRouter();

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                // cheap ping that requires auth
                await apiFetch(
                    `${API_BASE}/v1/auth/me/context`
                );
            } catch {
                if (!alive) return;
                const next = encodeURIComponent(window.location.pathname + window.location.search);
                router.replace(`/auth/login?next=${next}`);
            }
        })();
        return () => {
            alive = false;
        };
    }, [router]);
}
