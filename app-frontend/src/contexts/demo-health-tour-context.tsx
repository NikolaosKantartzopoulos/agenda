'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

import { HEALTH_GRAPHS_HREF, isHealthLogsRoute } from '@/lib/demoHealthTour';

type DemoHealthTourContextValue = {
    showHealthNavGuide: boolean;
    showHealthGraphsNavGuide: boolean;
    showHealthGraphsExplainer: boolean;
};

const DemoHealthTourContext = React.createContext<DemoHealthTourContextValue | null>(null);

export function DemoHealthTourProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const value = React.useMemo<DemoHealthTourContextValue>(() => ({
        showHealthNavGuide: true,
        showHealthGraphsNavGuide: isHealthLogsRoute(pathname),
        showHealthGraphsExplainer: pathname.startsWith(HEALTH_GRAPHS_HREF),
    }), [pathname]);

    return (
        <DemoHealthTourContext.Provider value={value}>
            {children}
        </DemoHealthTourContext.Provider>
    );
}

export function useDemoHealthTour(): DemoHealthTourContextValue {
    const ctx = React.useContext(DemoHealthTourContext);
    if (!ctx) {
        throw new Error('useDemoHealthTour must be used within DemoHealthTourProvider');
    }
    return ctx;
}
