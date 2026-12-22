import { redirect } from 'next/navigation';
import { isDemoMode } from '@/server/demoMode';
import SignupPageClient from './SignupPageClient';

export const dynamic = 'force-dynamic';

export default function SignupPage() {
    if (isDemoMode()) redirect('/auth/login');

    return <SignupPageClient />;
}
