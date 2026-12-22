'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Box, Button, Tooltip } from '@mui/material';
import { useNavDragMenu, type NavAction } from './useNavDragMenu';
import { isActiveRoute } from './nav-data';
import DemoGuideBadge, { NAVBAR_GUIDE_BADGE_SX } from '@/components/demo/DemoGuideBadge';

type NavLinkProps = {
    label: string;
    href: string;
    icon: React.ReactNode;
    isMobile: boolean;
    currentPath: string;
    exact?: boolean;
    showGuide?: boolean;
    actions?: NavAction[];
    onOpenActions?: () => void;
    /** Long-press, Shift+click, or right-click. Short click still navigates to href. */
    onAltActivate?: () => void;
    /** Tooltip suffix when alt-activate is set, e.g. "hold or Shift+click to search". */
    altHint?: string;
    /** Start preparing data for the alternate action during the press. */
    onPrepareAltActivate?: () => void;
};

const LONG_PRESS_MS = 450;
const MOVE_CANCEL_PX2 = 12 * 12;
const SWALLOW_CLICK_MS = 800;

const navButtonSx = {
    position: 'relative',
    overflow: 'visible',
} as const;

/** Stop native link callouts and text selection during navbar gestures. */
const navGestureSx = {
    WebkitTouchCallout: 'none',
    WebkitUserSelect: 'none',
    userSelect: 'none',
    touchAction: 'pan-x pinch-zoom',
    '& *': {
        WebkitTouchCallout: 'none',
        WebkitUserSelect: 'none',
        userSelect: 'none',
        pointerEvents: 'none',
    },
} as const;

function useAltActivateHandlers(
    href: string,
    onAltActivate?: () => void,
    onPrepareAltActivate?: () => void
) {
    const router = useRouter();
    const longPressFired = React.useRef(false);
    const pressActive = React.useRef(false);
    const startedAt = React.useRef(0);
    const start = React.useRef<{ x: number; y: number } | null>(null);
    const cleanupRef = React.useRef<(() => void) | null>(null);
    const navTimer = React.useRef<number | null>(null);

    const cancelScheduledNav = React.useCallback(() => {
        if (navTimer.current != null) {
            window.clearTimeout(navTimer.current);
            navTimer.current = null;
        }
    }, []);

    const clearExtra = React.useCallback(() => {
        cleanupRef.current?.();
        cleanupRef.current = null;
    }, []);

    const fireAlt = React.useCallback(() => {
        cancelScheduledNav();
        if (!onAltActivate || longPressFired.current) return;
        longPressFired.current = true;
        pressActive.current = false;
        clearExtra();

        onAltActivate();
        window.getSelection?.()?.removeAllRanges();

        const swallowClick = (ev: Event) => {
            ev.preventDefault();
            ev.stopPropagation();
        };
        document.addEventListener('click', swallowClick, true);

        const resetTimer = window.setTimeout(() => {
            document.removeEventListener('click', swallowClick, true);
            longPressFired.current = false;
            cleanupRef.current = null;
        }, SWALLOW_CLICK_MS);

        const prev = cleanupRef.current;
        cleanupRef.current = () => {
            prev?.();
            window.clearTimeout(resetTimer);
            document.removeEventListener('click', swallowClick, true);
        };
    }, [onAltActivate, cancelScheduledNav, clearExtra]);

    const resetPress = React.useCallback(() => {
        pressActive.current = false;
        start.current = null;
        startedAt.current = 0;
    }, []);

    React.useEffect(() => () => {
        clearExtra();
        cancelScheduledNav();
    }, [cancelScheduledNav, clearExtra]);

    if (!onAltActivate) {
        return null;
    }

    const movedTooFar = (x: number, y: number) => {
        if (!start.current) return true;
        const dx = x - start.current.x;
        const dy = y - start.current.y;
        return dx * dx + dy * dy > MOVE_CANCEL_PX2;
    };

    const finishPress = (x: number, y: number, shiftKey: boolean) => {
        if (!pressActive.current) return;
        const duration = Date.now() - startedAt.current;
        const moved = movedTooFar(x, y);

        resetPress();
        clearExtra();

        if (moved) return;

        // Shift matches long-press. Do not also follow href — Shift+click on a link opens a new window.
        if (shiftKey || duration >= LONG_PRESS_MS) {
            fireAlt();
            return;
        }

        if (!longPressFired.current) {
            // Let a following contextmenu cancel this. Otherwise ctrl+click (macOS right-click)
            // would open /health and the today shortcut.
            cancelScheduledNav();
            navTimer.current = window.setTimeout(() => {
                navTimer.current = null;
                if (!longPressFired.current) {
                    router.push(href);
                }
            }, 0);
        }
    };

    return {
        onPointerDown: (e: React.PointerEvent) => {
            if (e.button !== 0) return;
            longPressFired.current = false;
            pressActive.current = true;
            startedAt.current = Date.now();
            clearExtra();
            start.current = { x: e.clientX, y: e.clientY };
            onPrepareAltActivate?.();

            const isTouch = e.pointerType === 'touch';
            const blockContextMenu = (ev: Event) => {
                if (!pressActive.current && !longPressFired.current) return;
                ev.preventDefault();
                ev.stopPropagation();
                // A touch hold becomes an action only on release, after checking movement.
                if (!isTouch) fireAlt();
            };
            window.addEventListener('contextmenu', blockContextMenu, true);
            cleanupRef.current = () => {
                window.removeEventListener('contextmenu', blockContextMenu, true);
            };
        },
        onPointerMove: (e: React.PointerEvent) => {
            if (!pressActive.current || !start.current) return;
            if (movedTooFar(e.clientX, e.clientY)) {
                resetPress();
                clearExtra();
            }
        },
        onPointerUp: (e: React.PointerEvent) => {
            finishPress(e.clientX, e.clientY, e.shiftKey);
        },
        onPointerCancel: () => {
            resetPress();
            clearExtra();
        },
        onContextMenu: (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            fireAlt();
        },
        onClick: (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (e.shiftKey && !longPressFired.current) {
                fireAlt();
            } else if (e.detail === 0 && !longPressFired.current) {
                router.push(href);
            }
        },
    };
}

export default function NavLink({
    label,
    href,
    icon,
    isMobile,
    currentPath,
    exact = false,
    showGuide = false,
    actions,
    onOpenActions,
    onAltActivate,
    altHint,
    onPrepareAltActivate,
}: NavLinkProps) {
    const isActive = exact ? currentPath === href : isActiveRoute(currentPath, href);
    const color = isActive ? 'primary' : 'inherit';
    const altHandlers = useAltActivateHandlers(href, onAltActivate, onPrepareAltActivate);
    const dragMenu = useNavDragMenu(label, actions, onOpenActions);
    const tooltip = onAltActivate ? `${label} · ${altHint ?? tr("hold or Shift+click")}` : label;
    const sx = {
        ...navButtonSx,
        ...navGestureSx,
    };
    const handlers = {
        ...dragMenu.props,
        draggable: false,
        onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
            if (dragMenu.onPointerDown(event)) altHandlers?.onPointerDown(event);
        },
        onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
            if (dragMenu.onPointerMove(event)) altHandlers?.onPointerCancel();
            else altHandlers?.onPointerMove(event);
        },
        onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
            if (dragMenu.onPointerUp(event)) altHandlers?.onPointerCancel();
            else if (event.isPrimary) altHandlers?.onPointerUp(event);
        },
        onPointerCancel: (event: React.PointerEvent<HTMLElement>) => {
            if (dragMenu.onPointerCancel(event)) altHandlers?.onPointerCancel();
        },
        onLostPointerCapture: (event: React.PointerEvent<HTMLElement>) => {
            if (dragMenu.onPointerCancel(event)) altHandlers?.onPointerCancel();
        },
        onContextMenu: (event: React.MouseEvent<HTMLElement>) => {
            if (!dragMenu.blockContextMenu(event)) altHandlers?.onContextMenu(event);
        },
        onClick: (event: React.MouseEvent<HTMLElement>) => {
            if (!dragMenu.blockClick(event)) altHandlers?.onClick(event);
        },
        onKeyDown: dragMenu.onKeyDown,
    };

    const linkProps = altHandlers ? {} : { component: Link, href };
    const button = (
        <Button
            {...linkProps}
            color={color}
            startIcon={icon}
            sx={(theme) => ({
                ...sx,
                fontWeight: 500,
                // Match the icon-only layout before React hydrates.
                [theme.breakpoints.down('md')]: {
                    minWidth: 0,
                    p: 1,
                    borderRadius: '50%',
                    '& .MuiButton-startIcon': {
                        m: 0,
                        '& > .MuiSvgIcon-root': { fontSize: theme.typography.pxToRem(24) },
                    },
                },
            })}
            aria-label={tooltip}
            {...handlers}
        >
            <Box component="span" sx={{ display: { xs: 'none', md: 'inline' } }}>
                {label}
            </Box>
            {showGuide && <DemoGuideBadge inset compact sx={NAVBAR_GUIDE_BADGE_SX} />}
        </Button>
    );

    return (
        <>
            {onAltActivate ? (
                <Tooltip
                    title={dragMenu.isOpen ? '' : tooltip}
                    disableFocusListener={isMobile}
                    disableHoverListener={isMobile}
                    disableTouchListener
                    disableInteractive
                >
                    {button}
                </Tooltip>
            ) : button}
            {dragMenu.element}
        </>
    );
}
