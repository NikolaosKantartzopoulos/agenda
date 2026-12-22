import LoadingSpinner from '@/components/LoadingSpinner';
import { Suspense } from 'react';
import { getSharedDemoLogin, isDemoMode } from '@/server/demoMode';
import LoginPageClient from './LoginPageClient';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
    const sharedDemoLogin = await getSharedDemoLogin();
    return (
        <Suspense fallback={<LoadingSpinner size={28} sx={{ minHeight: '100dvh' }} />}>
            <LoginPageClient demoMode={isDemoMode()} sharedDemoLogin={sharedDemoLogin} />
        </Suspense>
    );
}
