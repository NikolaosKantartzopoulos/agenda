'use client';

import * as React from 'react';

/**
 * Border-box height from the attached element’s top to the bottom of the
 * visual viewport. Tracking `visualViewport` keeps that bottom edge above
 * the mobile keyboard, whether the browser resizes the layout or overlays it.
 */
export function useFillToVisualBottom(
    enabled: boolean,
    remeasureKey?: unknown,
): {
    ref: (node: HTMLDivElement | null) => void;
    height: number | null;
} {
    const elementRef = React.useRef<HTMLDivElement | null>(null);
    const enabledRef = React.useRef(enabled);
    const [height, setHeight] = React.useState<number | null>(null);

    enabledRef.current = enabled;

    const update = React.useCallback(() => {
        const el = elementRef.current;
        if (!enabledRef.current || !el) {
            setHeight(null);
            return;
        }

        const rawTop = el.getBoundingClientRect().top;
        // A focused field can scroll the page under the keyboard. Pull it back
        // so the docked action stays on the visual bottom.
        if (rawTop < -1 && window.scrollY > 0) window.scrollTo(0, 0);

        const visualViewport = window.visualViewport;
        const top = Math.max(0, el.getBoundingClientRect().top);
        const visibleHeight = visualViewport?.height ?? window.innerHeight;
        const next = Math.max(0, Math.floor(visibleHeight - top));
        setHeight((prev) => (prev === next ? prev : next));
    }, []);

    const ref = React.useCallback(
        (node: HTMLDivElement | null) => {
            elementRef.current = node;
            update();
        },
        [update],
    );

    React.useLayoutEffect(() => {
        if (!enabled) {
            setHeight(null);
            return undefined;
        }

        update();
        const visualViewport = window.visualViewport;
        visualViewport?.addEventListener('resize', update);
        visualViewport?.addEventListener('scroll', update);
        window.addEventListener('resize', update);
        window.addEventListener('orientationchange', update);

        const html = document.documentElement;
        const prevHtmlOverflow = html.style.overflow;
        const prevBodyOverflow = document.body.style.overflow;
        html.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';

        return () => {
            visualViewport?.removeEventListener('resize', update);
            visualViewport?.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
            window.removeEventListener('orientationchange', update);
            html.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
        };
    }, [enabled, update]);

    React.useLayoutEffect(() => {
        if (!enabled) return;
        update();
    }, [enabled, remeasureKey, update]);

    return { ref, height };
}
