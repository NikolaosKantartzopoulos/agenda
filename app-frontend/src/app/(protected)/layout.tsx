import { headers } from 'next/headers';
import Navbar from '@/components/navbar/Navbar';
import MainContent from '@/components/MainContent';
import QuickGoPalette from '@/components/QuickGoPalette/QuickGoPalette';
import GlobalSearchProvider from '@/components/GlobalSearchPalette/GlobalSearchPalette';
import PageSearchFocusProvider from '@/components/PageSearchFocusHotkey';
import { MeProvider } from '@/contexts/me-context';
import ReactQueryProvider from '@/app/providers';
import { loadMeContextOrRedirect } from '@/server/loadMeContext';
import { DemoCalendarTourProvider } from '@/contexts/demo-calendar-tour-context';
import { DemoFinancesTourProvider } from '@/contexts/demo-finances-tour-context';
import { DemoHealthTourProvider } from '@/contexts/demo-health-tour-context';

export const dynamic = 'force-dynamic';

export default async function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const h = await headers();
    const pathname = h.get('x-pathname') ?? '/';
    const me = await loadMeContextOrRedirect(pathname);

    return (
        <ReactQueryProvider>
            <PageSearchFocusProvider>
                <MeProvider initialData={me}>
                    <DemoCalendarTourProvider>
                        <DemoFinancesTourProvider>
                            <DemoHealthTourProvider>
                                <GlobalSearchProvider>
                                    <Navbar />
                                    <QuickGoPalette />
                                    <MainContent>{children}</MainContent>
                                </GlobalSearchProvider>
                            </DemoHealthTourProvider>
                        </DemoFinancesTourProvider>
                    </DemoCalendarTourProvider>
                </MeProvider>
            </PageSearchFocusProvider>
        </ReactQueryProvider>
    );
}
