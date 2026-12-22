'use client';

import SearchField from '@/components/SearchField';
import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { flushSync } from 'react-dom';
import {
    Box,
    Dialog,
    DialogContent,
    DialogTitle,
    InputAdornment,
    LinearProgress,
    List,
    ListItemButton,
    ListItemText,
    Typography,
    useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { getCalendarEventsByEventTime, getCalendarSeries } from '@/app/(protected)/calendar/_api/calendar-client';
import { calendarKeys } from '@/app/(protected)/calendar/_helpers/calendarKeys';
import type { EventEntryDto, EventSeriesDto, TeamId as CalendarTeamId } from '@/app/(protected)/calendar/_types/calendar-types';
import { getFolders, getNotes } from '@/app/(protected)/notes/_api/notes-client';
import type { NoteEntryDto, NoteFolderDto, TeamId as NotesTeamId } from '@/app/(protected)/notes/_types/notes-types';
import { notesKeys } from '@/app/(protected)/notes/_utils/notesKeys';
import { getRecipes } from '@/app/(protected)/recipes/_api/recipes-client';
import type { RecipeDto, TeamId as RecipesTeamId } from '@/app/(protected)/recipes/_types/recipes-types';
import { useMeContext } from '@/contexts/me-context';
import { useT } from '@/i18n/I18nProvider';

import { buildGlobalSearchHits, type GlobalSearchHit } from './build-global-search-hits';

type GlobalSearchContextValue = {
    openSearch: () => void;
};

const GlobalSearchContext = React.createContext<GlobalSearchContextValue | null>(null);

export function useOpenGlobalSearch(): () => void {
    const ctx = React.useContext(GlobalSearchContext);
    if (!ctx) {
        throw new Error('useOpenGlobalSearch must be used within GlobalSearchProvider');
    }
    return ctx.openSearch;
}

/**
 * Detect ⌘⌥K / Ctrl+Alt+K using `e.code`, not `e.key`.
 * On macOS, Option+letter usually inserts a different character, so `e.key` would miss it.
 */
function isSearchHotkey(e: KeyboardEvent) {
    if (e.repeat) return false;
    if (e.code !== 'KeyK') return false;
    return (e.metaKey || e.ctrlKey) && e.altKey && !e.shiftKey;
}

function useGlobalSearchSources(enabled: boolean) {
    const { activeTeamId } = useMeContext();
    const teamId = activeTeamId ?? '';
    const canFetch = enabled && !!activeTeamId;

    const notesQuery = useQuery<NoteEntryDto[]>({
        queryKey: ['notes', 'list', teamId, false],
        queryFn: ({ signal }) => getNotes(teamId as NotesTeamId, { userOnly: false, signal }),
        enabled: canFetch,
    });

    const foldersQuery = useQuery<NoteFolderDto[]>({
        queryKey: notesKeys.folders(teamId),
        queryFn: ({ signal }) => getFolders(teamId as NotesTeamId, { signal }),
        enabled: canFetch,
    });

    const eventsQuery = useQuery<EventEntryDto[]>({
        queryKey: ['calendar', 'events-by-time', teamId, 'All', 'All'],
        queryFn: ({ signal }) =>
            getCalendarEventsByEventTime(teamId as CalendarTeamId, { pastEntries: 'true', signal }),
        enabled: canFetch,
    });

    const seriesQuery = useQuery<EventSeriesDto[]>({
        queryKey: calendarKeys.seriesStrip(teamId || 'missing'),
        queryFn: ({ signal }) =>
            getCalendarSeries(teamId as CalendarTeamId, { pastEntries: 'true', signal }),
        enabled: canFetch,
    });

    const recipesQuery = useQuery<RecipeDto[]>({
        queryKey: ['recipes', teamId],
        queryFn: () => getRecipes(teamId as RecipesTeamId),
        enabled: canFetch,
    });

    const isFetching =
        notesQuery.isFetching ||
        foldersQuery.isFetching ||
        eventsQuery.isFetching ||
        seriesQuery.isFetching ||
        recipesQuery.isFetching;

    const isError =
        notesQuery.isError &&
        foldersQuery.isError &&
        eventsQuery.isError &&
        seriesQuery.isError &&
        recipesQuery.isError;

    const notes = notesQuery.data ?? [];
    const folders = foldersQuery.data ?? [];
    const events = eventsQuery.data ?? [];
    const series = seriesQuery.data ?? [];
    const recipes = recipesQuery.data ?? [];

    const sources = React.useMemo(
        () => ({ notes, folders, events, series, recipes }),
        [notes, folders, events, series, recipes]
    );

    return {
        sources,
        isFetching,
        isError,
    };
}

function clearDocumentSelection() {
    const sel = window.getSelection?.();
    if (sel && sel.rangeCount > 0) sel.removeAllRanges();
}

function GlobalSearchDialog({
    open,
    onClose,
    inputRef,
    isMobile,
    hotkeyFocusPendingRef,
}: {
    open: boolean;
    onClose: () => void;
    inputRef: React.RefObject<HTMLInputElement | null>;
    isMobile: boolean;
    hotkeyFocusPendingRef: React.RefObject<boolean>;
}) {
    const router = useRouter();
    const t = useT();
    const [query, setQuery] = React.useState('');
    const [activeIndex, setActiveIndex] = React.useState(0);
    const { sources, isFetching, isError } = useGlobalSearchSources(open);

    const hits = React.useMemo(() => buildGlobalSearchHits(query, sources), [query, sources]);

    const focusSearchInput = React.useCallback(() => {
        clearDocumentSelection();
        const el = inputRef.current;
        if (!el) return false;
        el.focus();
        return document.activeElement === el;
    }, [inputRef]);

    React.useEffect(() => {
        if (!open) {
            setQuery('');
            setActiveIndex(0);
            return;
        }
        // Hotkey opens wait for modifier keyup in the provider — focusing during
        // ⌘⌥K keydown gives a caret that does not accept typing until a click.
        if (hotkeyFocusPendingRef.current) return;
        const id = window.requestAnimationFrame(focusSearchInput);
        const id2 = window.setTimeout(focusSearchInput, isMobile ? 16 : 0);
        return () => {
            window.cancelAnimationFrame(id);
            window.clearTimeout(id2);
        };
    }, [open, focusSearchInput, isMobile, hotkeyFocusPendingRef]);

    React.useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    React.useEffect(() => {
        if (activeIndex >= hits.length) {
            setActiveIndex(Math.max(0, hits.length - 1));
        }
    }, [activeIndex, hits.length]);

    const go = React.useCallback(
        (href: string) => {
            onClose();
            router.push(href);
        },
        [onClose, router]
    );

    const goHit = React.useCallback(
        (hit: GlobalSearchHit | undefined) => {
            if (!hit) return;
            go(hit.href);
        },
        [go]
    );

    const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (hits.length === 0) return;
            setActiveIndex((i) => (i + 1) % hits.length);
            return;
        }
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (hits.length === 0) return;
            setActiveIndex((i) => (i - 1 + hits.length) % hits.length);
            return;
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            goHit(hits[activeIndex]);
        }
    };

    const trimmed = query.trim();
    const showEmpty = trimmed.length > 0 && !isFetching && hits.length === 0;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
            keepMounted={isMobile}
            disableAutoFocus
            disableRestoreFocus
            disableEnforceFocus={isMobile}
            transitionDuration={0}
            slotProps={{
                transition: {
                    onEntered: () => {
                        if (hotkeyFocusPendingRef.current) return;
                        focusSearchInput();
                    },
                },
                paper: {
                    sx: {
                        borderRadius: 2,
                        maxHeight: { xs: 'calc(100dvh - 2rem)', sm: 'min(72vh, 640px)' },
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        m: { xs: '0 1rem 1rem', sm: 2 },
                        width: { xs: 'calc(100% - 2rem)', sm: undefined },
                    },
                },
            }}
            sx={{
                '& .MuiDialog-container': {
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    pt: { xs: '1rem', sm: 0 },
                },
            }}
        >
            <Box
                data-global-search-root
                sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1, overflow: 'hidden' }}
            >
                <DialogTitle
                    sx={{
                        pb: 0.5,
                        userSelect: 'none',
                        WebkitUserSelect: 'none',
                    }}
                >
                    <Typography variant="body1" component="span" sx={{ fontWeight: 700 }}>

                        {tr("Search")}
                    </Typography>
                    <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}
                    >

                        {tr("Notes, events, recipes, folders, series · Esc to close · ⌘⌥K / Ctrl+Alt+K")}
                    </Typography>
                </DialogTitle>
                <DialogContent sx={{ pt: 1, display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1, overflow: 'hidden' }}>
                    <Box
                        component="form"
                        autoComplete="off"
                        onSubmit={(e) => e.preventDefault()}
                    >
                        <SearchField
                            fullWidth
                            size="small"
                            type="search"
                            name="schedule-global-search-q"
                            id="schedule-global-search-q"
                            autoComplete="off"
                            inputRef={inputRef}
                            value={query}
                            onValueChange={setQuery}
                            onKeyDown={onInputKeyDown}
                            placeholder={t('common.search')}
                            sx={{
                                '& input[type="search"]::-webkit-search-decoration, & input[type="search"]::-webkit-search-cancel-button':
                                    {
                                        WebkitAppearance: 'none',
                                    },
                            }}
                            slotProps={{
                                htmlInput: {
                                    enterKeyHint: 'search',
                                    inputMode: 'search',
                                    autoCapitalize: 'none',
                                    autoCorrect: 'off',
                                    spellCheck: false,
                                    autoComplete: 'off',
                                    'data-1p-ignore': true,
                                    'data-lpignore': 'true',
                                    'data-form-type': 'other',
                                    // 16px avoids iOS zoom-on-focus; matches theme body2-ish size on small.
                                    style: isMobile ? { fontSize: '16px' } : undefined,
                                },
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon color="action" fontSize="small" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />
                    </Box>
                    {isFetching && <LinearProgress sx={{ mt: 1, borderRadius: 1 }} />}
                    {isError && (
                        <Typography variant="body2" color="error" sx={{ mt: 1.5 }}>

                            {tr("Search could not load. Try again.")}
                        </Typography>
                    )}
                    {!trimmed && !isFetching && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>

                            {tr("Type to search titles and bodies.")}
                        </Typography>
                    )}
                    {showEmpty && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>

                            {tr("No matches.")}
                        </Typography>
                    )}
                    {hits.length > 0 && (
                        <List dense disablePadding sx={{ mt: 1, overflow: 'auto', flex: 1 }}>
                            {hits.map((hit, index) => (
                                <ListItemButton
                                    key={hit.key}
                                    selected={index === activeIndex}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onClick={() => go(hit.href)}
                                    sx={{ borderRadius: 1, mb: 0.25 }}
                                >
                                    <ListItemText
                                        primary={hit.title || '(untitled)'}
                                        secondary={hit.typeLabel}
                                        slotProps={{
                                            primary: { noWrap: true, sx: { fontWeight: 600 } },
                                            secondary: { noWrap: true },
                                        }}
                                    />
                                </ListItemButton>
                            ))}
                        </List>
                    )}
                </DialogContent>
            </Box>
        </Dialog>
    );
}

export default function GlobalSearchProvider({ children }: { children: React.ReactNode }) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [open, setOpen] = React.useState(false);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const hotkeyFocusPendingRef = React.useRef(false);
    const hotkeyFocusTimerRef = React.useRef<number>(0);
    const openRef = React.useRef(open);
    openRef.current = open;

    const clearHotkeyFocusTimer = React.useCallback(() => {
        if (hotkeyFocusTimerRef.current) {
            window.clearTimeout(hotkeyFocusTimerRef.current);
            hotkeyFocusTimerRef.current = 0;
        }
    }, []);

    const commitSearchFocus = React.useCallback(() => {
        const el = inputRef.current;
        if (!el) return;
        clearDocumentSelection();
        // Re-apply focus even if this node is already activeElement: a focus that
        // happened while ⌘/⌥ were down is ignored for typing until blur+focus.
        if (document.activeElement === el) {
            el.blur();
        }
        el.focus();
    }, []);

    const focusSearchInput = React.useCallback(() => {
        clearDocumentSelection();
        const el = inputRef.current;
        if (!el) return;
        el.focus();
    }, []);

    const openSearch = React.useCallback(() => {
        hotkeyFocusPendingRef.current = false;
        clearHotkeyFocusTimer();
        flushSync(() => setOpen(true));
        focusSearchInput();
        window.requestAnimationFrame(focusSearchInput);
    }, [clearHotkeyFocusTimer, focusSearchInput]);

    const close = React.useCallback(() => {
        hotkeyFocusPendingRef.current = false;
        clearHotkeyFocusTimer();
        setOpen(false);
    }, [clearHotkeyFocusTimer]);

    React.useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (!isSearchHotkey(e)) return;
            e.preventDefault();
            e.stopPropagation();
            if (openRef.current) {
                hotkeyFocusPendingRef.current = false;
                clearHotkeyFocusTimer();
                setOpen(false);
                return;
            }
            // Focus on keyup once ⌘/⌥/Ctrl are up. Focusing here (modifiers still
            // down) looks focused but does not accept typing until the field is clicked.
            hotkeyFocusPendingRef.current = true;
            flushSync(() => setOpen(true));
            clearHotkeyFocusTimer();
            hotkeyFocusTimerRef.current = window.setTimeout(() => {
                if (!hotkeyFocusPendingRef.current) return;
                hotkeyFocusPendingRef.current = false;
                commitSearchFocus();
            }, 160);
        };

        const onKeyUp = (e: KeyboardEvent) => {
            if (!hotkeyFocusPendingRef.current) return;
            if (e.metaKey || e.altKey || e.ctrlKey) return;
            hotkeyFocusPendingRef.current = false;
            clearHotkeyFocusTimer();
            commitSearchFocus();
        };

        window.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('keyup', onKeyUp, true);
        return () => {
            window.removeEventListener('keydown', onKeyDown, true);
            window.removeEventListener('keyup', onKeyUp, true);
            clearHotkeyFocusTimer();
        };
    }, [clearHotkeyFocusTimer, commitSearchFocus]);

    const ctx = React.useMemo(() => ({ openSearch }), [openSearch]);

    return (
        <GlobalSearchContext.Provider value={ctx}>
            {children}
            <GlobalSearchDialog
                open={open}
                onClose={close}
                inputRef={inputRef}
                isMobile={isMobile}
                hotkeyFocusPendingRef={hotkeyFocusPendingRef}
            />
        </GlobalSearchContext.Provider>
    );
}
