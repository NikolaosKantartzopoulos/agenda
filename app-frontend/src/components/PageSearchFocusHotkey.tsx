'use client';

import * as React from 'react';

type PageSearchFocusContextValue = {
    setSearchInput: (el: HTMLInputElement | null, ownerId: symbol) => void;
};

const PageSearchFocusContext = React.createContext<PageSearchFocusContextValue | null>(null);

function isEditableTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    return target.isContentEditable;
}

/** Physical slash key — works regardless of keyboard layout producing a different character. */
function isSlashHotkey(e: KeyboardEvent): boolean {
    if (e.repeat) return false;
    if (e.metaKey || e.ctrlKey || e.altKey) return false;
    return e.code === 'Slash' || e.key === '/';
}

export function PageSearchFocusProvider({ children }: { children: React.ReactNode }) {
    const searchInputRef = React.useRef<HTMLInputElement | null>(null);
    const ownerRef = React.useRef<symbol | null>(null);

    const setSearchInput = React.useCallback((el: HTMLInputElement | null, ownerId: symbol) => {
        if (el) {
            searchInputRef.current = el;
            ownerRef.current = ownerId;
            return;
        }
        if (ownerRef.current === ownerId) {
            searchInputRef.current = null;
            ownerRef.current = null;
        }
    }, []);

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (!isSlashHotkey(e) || isEditableTarget(e.target)) return;

            const input = searchInputRef.current;
            if (!input || input.disabled) return;

            const modalOpen = document.querySelector('.MuiModal-open');
            if (modalOpen && !modalOpen.contains(input)) return;

            e.preventDefault();
            e.stopPropagation();
            input.focus({ preventScroll: true });
            input.select();
        };

        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    }, []);

    return (
        <PageSearchFocusContext.Provider value={{ setSearchInput }}>
            {children}
        </PageSearchFocusContext.Provider>
    );
}

/** Attach to a page-level search TextField via `inputRef`. */
export function usePageSearchInputRef(enabled = true) {
    const ctx = React.useContext(PageSearchFocusContext);
    const ownerId = React.useMemo(() => Symbol('page-search'), []);

    const setRef = React.useCallback(
        (node: HTMLInputElement | null) => {
            if (!ctx) return;
            ctx.setSearchInput(enabled && node ? node : null, ownerId);
        },
        [enabled, ctx, ownerId]
    );

    React.useEffect(() => {
        if (!enabled && ctx) {
            ctx.setSearchInput(null, ownerId);
        }
    }, [enabled, ctx, ownerId]);

    return setRef;
}

export default PageSearchFocusProvider;
