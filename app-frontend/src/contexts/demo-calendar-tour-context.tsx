'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

import { isCalendarTourRoute } from '@/lib/demoCalendarTour';

type DemoCalendarTourContextValue = {
    showCalendarNavGuide: boolean;
    showCalendarOptimizationExplainer: boolean;
};

const DemoCalendarTourContext = React.createContext<DemoCalendarTourContextValue | null>(null);

export function DemoCalendarTourProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const value = React.useMemo<DemoCalendarTourContextValue>(() => ({
        showCalendarNavGuide: true,
        showCalendarOptimizationExplainer: isCalendarTourRoute(pathname),
    }), [pathname]);

    return (
        <DemoCalendarTourContext.Provider value={value}>
            {children}
        </DemoCalendarTourContext.Provider>
    );
}

export function useDemoCalendarTour(): DemoCalendarTourContextValue {
    const ctx = React.useContext(DemoCalendarTourContext);
    if (!ctx) {
        throw new Error('useDemoCalendarTour must be used within DemoCalendarTourProvider');
    }
    return ctx;
}
