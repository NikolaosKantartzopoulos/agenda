'use client';

import * as React from 'react';
import { NAVBAR_HEIGHT } from '@/components/navbar/navbarLayout';

/**
 * Visible height below the sticky navbar, tracking the visual viewport so a
 * mobile keyboard shrinks the page instead of covering the bottom fields.
 */
export function useVisibleBelowNavbarHeight(enabled: boolean): number | null {
    const [height, setHeight] = React.useState<number | null>(null);

    React.useEffect(() => {
        if (!enabled) {
            setHeight(null);
            return undefined;
        }

        const update = () => {
            const visualViewport = window.visualViewport;
            const visibleTop = visualViewport?.offsetTop ?? 0;
            const visibleHeight = visualViewport?.height ?? window.innerHeight;
            const visibleBottom = visibleTop + visibleHeight;
            const contentTop = Math.max(visibleTop, NAVBAR_HEIGHT);
            setHeight(Math.max(0, Math.round(visibleBottom - contentTop)));
        };

        update();
        const visualViewport = window.visualViewport;
        visualViewport?.addEventListener('resize', update);
        visualViewport?.addEventListener('scroll', update);
        window.addEventListener('resize', update);
        return () => {
            visualViewport?.removeEventListener('resize', update);
            visualViewport?.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [enabled]);

    return height;
}
