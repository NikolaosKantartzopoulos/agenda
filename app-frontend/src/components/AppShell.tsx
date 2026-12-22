'use client';

import * as React from 'react';
import { Toaster } from 'react-hot-toast';
import I18nProvider from '@/i18n/I18nProvider';
import ColorSchemeSync from '@/components/ColorSchemeSync';
import PwaServiceWorker from '@/components/PwaServiceWorker';

export default function AppShell({ children }: { children: React.ReactNode }) {
    return (
        <I18nProvider>
            <ColorSchemeSync />
            {children}
            <Toaster position="bottom-center" />
            <PwaServiceWorker />
        </I18nProvider>
    );
}
