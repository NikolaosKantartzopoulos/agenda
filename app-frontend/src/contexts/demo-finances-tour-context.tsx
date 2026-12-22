'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

import { MONTHLY_VIEW_PREFIX, MONTHLY_WIZARD_HREF } from '@/lib/demoFinancesTour';

type DemoFinancesTourContextValue = {
    showFinancesNavGuide: boolean;
    showMonthlyWizardGuide: boolean;
    showLast6mGuide: boolean;
    showViewExplainer: boolean;
};

const DemoFinancesTourContext = React.createContext<DemoFinancesTourContextValue | null>(null);

export function DemoFinancesTourProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const value = React.useMemo<DemoFinancesTourContextValue>(() => ({
        showFinancesNavGuide: true,
        showMonthlyWizardGuide: pathname === '/finances',
        showLast6mGuide: pathname.startsWith(MONTHLY_WIZARD_HREF),
        showViewExplainer: pathname.startsWith(MONTHLY_VIEW_PREFIX),
    }), [pathname]);

    return (
        <DemoFinancesTourContext.Provider value={value}>
            {children}
        </DemoFinancesTourContext.Provider>
    );
}

export function useDemoFinancesTour(): DemoFinancesTourContextValue {
    const ctx = React.useContext(DemoFinancesTourContext);
    if (!ctx) {
        throw new Error('useDemoFinancesTour must be used within DemoFinancesTourProvider');
    }
    return ctx;
}
