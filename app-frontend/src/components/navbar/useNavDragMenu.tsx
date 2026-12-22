'use client';

import * as React from 'react';
import { flushSync } from 'react-dom';
import { ClickAwayListener, ListItemIcon, MenuItem, MenuList, Paper, Portal } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { translate as tr } from '@/i18n/translate';

export type NavAction = {
    label: string;
    icon: React.ReactElement;
    onSelect: () => void;
    dividerAfter?: boolean;
    badge?: React.ReactElement;
};

type Drag = {
    pointerId: number;
    x: number;
    y: number;
    opened: boolean;
    position?: { x: number; y: number };
};

type OpenMenu = {
    anchor: HTMLElement;
    keyboard: boolean;
    top: number;
    left: number;
    width: number;
    maxHeight: number;
};

const DRAG_DISTANCE = 12;
const MENU_WIDTH = 272;
const EDGE_GAP = 8;
const ROW_MIN_HEIGHT = { xs: 52, md: 44 };
const SCROLL_EDGE = 24;
const SCROLL_STEP = 6;

function rowAt(list: HTMLUListElement | null, x: number, y: number) {
    const row = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-nav-action]');
    return row && list?.contains(row) ? Number(row.dataset.navAction) : null;
}

export function useNavDragMenu(label: string, actions: NavAction[] = [], onOpen?: () => void) {
    const id = React.useId();
    const drag = React.useRef<Drag | null>(null);
    const suppressClick = React.useRef(false);
    const list = React.useRef<HTMLUListElement>(null);
    const [menu, setMenu] = React.useState<OpenMenu | null>(null);
    const [hovered, setHovered] = React.useState<number | null>(null);

    function open(anchor: HTMLElement, keyboard: boolean) {
        const navbar = anchor.closest('[data-main-navbar]');
        if (!navbar) return false;

        const icon = (anchor.querySelector('svg') ?? anchor).getBoundingClientRect();
        const top = navbar.getBoundingClientRect().bottom;
        const viewportWidth = document.documentElement.clientWidth;
        const width = Math.min(MENU_WIDTH, viewportWidth - EDGE_GAP * 2);
        const center = (icon.left + icon.right) / 2;
        const left = Math.max(EDGE_GAP, Math.min(center - width / 2, viewportWidth - width - EDGE_GAP));

        setHovered(null);
        setMenu({ anchor, keyboard, top, left, width, maxHeight: window.innerHeight - top });
        onOpen?.();
        return true;
    }

    function close() {
        if (menu?.keyboard) menu.anchor.focus();
        setMenu(null);
        setHovered(null);
    }

    function select(index: number | null) {
        close();
        if (index != null) actions[index]?.onSelect();
    }

    React.useEffect(() => {
        if (!menu) return;
        let frame = 0;
        const scrollAtEdge = () => {
            const position = drag.current?.position;
            if (!position) return;

            const paper = list.current?.parentElement;
            if (paper) {
                if (paper.scrollHeight <= paper.clientHeight) return;
                const { top, bottom, left, right } = paper.getBoundingClientRect();
                const { x, y } = position;
                if (x >= left && x <= right && y >= top && y <= bottom) {
                    const previousTop = paper.scrollTop;
                    if (y >= bottom - SCROLL_EDGE) paper.scrollTop += SCROLL_STEP;
                    else if (y <= top + SCROLL_EDGE) paper.scrollTop -= SCROLL_STEP;
                    if (paper.scrollTop !== previousTop) setHovered(rowAt(list.current, x, y));
                }
            }
            frame = requestAnimationFrame(scrollAtEdge);
        };
        if (!menu.keyboard) frame = requestAnimationFrame(scrollAtEdge);

        const dismiss = () => {
            drag.current = null;
            setMenu(null);
        };
        window.addEventListener('resize', dismiss);
        window.addEventListener('blur', dismiss);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', dismiss);
            window.removeEventListener('blur', dismiss);
        };
    }, [menu]);

    return {
        isOpen: Boolean(menu),
        props: {
            'aria-haspopup': 'menu' as const,
            'aria-expanded': Boolean(menu),
            'aria-controls': menu ? id : undefined,
            'aria-keyshortcuts': 'ArrowDown',
        },
        onPointerDown(event: React.PointerEvent<HTMLElement>) {
            if (!event.isPrimary || event.button !== 0) return false;
            suppressClick.current = false;
            if (menu) close();
            drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, opened: false };
            event.currentTarget.setPointerCapture(event.pointerId);
            return true;
        },
        onPointerMove(event: React.PointerEvent<HTMLElement>) {
            const current = drag.current;
            if (current?.pointerId !== event.pointerId) return false;
            const dx = event.clientX - current.x;
            const dy = event.clientY - current.y;
            if (!suppressClick.current && Math.max(Math.abs(dx), Math.abs(dy)) >= DRAG_DISTANCE) {
                suppressClick.current = true;
                if (dy >= DRAG_DISTANCE && dy > Math.abs(dx)) {
                    // The rows need to be hit-testable even if the pointer is released immediately.
                    current.opened = flushSync(() => open(event.currentTarget, false));
                }
            }
            if (current.opened) {
                current.position = { x: event.clientX, y: event.clientY };
                setHovered(rowAt(list.current, event.clientX, event.clientY));
            }
            return suppressClick.current;
        },
        onPointerUp(event: React.PointerEvent<HTMLElement>) {
            const current = drag.current;
            if (current?.pointerId !== event.pointerId) return false;
            drag.current = null;
            if (current.opened) select(rowAt(list.current, event.clientX, event.clientY));
            return suppressClick.current;
        },
        onPointerCancel(event: React.PointerEvent<HTMLElement>) {
            const current = drag.current;
            if (current?.pointerId !== event.pointerId) return false;
            drag.current = null;
            suppressClick.current = true;
            if (current.opened) close();
            return true;
        },
        blockClick(event: React.MouseEvent<HTMLElement>) {
            if (event.detail === 0 || !suppressClick.current) return false;
            event.preventDefault();
            event.stopPropagation();
            return true;
        },
        blockContextMenu(event: React.MouseEvent<HTMLElement>) {
            if (!drag.current || !suppressClick.current) return false;
            event.preventDefault();
            event.stopPropagation();
            return true;
        },
        onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
            if (event.key !== 'ArrowDown') return;
            event.preventDefault();
            open(event.currentTarget, true);
        },
        element: menu && (
            <Portal>
                <ClickAwayListener onClickAway={() => { if (!drag.current) close(); }}>
                    <Paper
                        elevation={6}
                        sx={{
                            position: 'fixed',
                            zIndex: (theme) => theme.zIndex.appBar + 1,
                            top: menu.top,
                            left: menu.left,
                            width: menu.width,
                            maxHeight: menu.maxHeight,
                            overflowY: 'auto',
                            borderTopLeftRadius: 0,
                            borderTopRightRadius: 0,
                        }}
                    >
                        <MenuList
                            id={id}
                            ref={list}
                            aria-label={label}
                            autoFocusItem={menu.keyboard}
                            variant="menu"
                            disablePadding
                            onBlur={(event) => {
                                if (menu.keyboard && !event.currentTarget.contains(event.relatedTarget)) setMenu(null);
                            }}
                            onKeyDown={(event) => {
                                if (event.key !== 'Escape') return;
                                event.preventDefault();
                                event.stopPropagation();
                                drag.current = null;
                                close();
                            }}
                        >
                            {actions.map((action, index) => (
                                <MenuItem
                                    key={index}
                                    data-nav-action={index}
                                    selected={hovered === index}
                                    divider={action.dividerAfter}
                                    onClick={() => select(index)}
                                    sx={{ minHeight: ROW_MIN_HEIGHT, whiteSpace: 'normal' }}
                                >
                                    <ListItemIcon aria-hidden="true">{action.icon}</ListItemIcon>
                                    {action.label}
                                    {action.badge}
                                </MenuItem>
                            ))}
                            <MenuItem
                                data-nav-action={actions.length}
                                selected={hovered === actions.length}
                                onClick={close}
                                sx={{
                                    minHeight: ROW_MIN_HEIGHT,
                                    justifyContent: 'center',
                                    gap: 1,
                                    borderTop: 1,
                                    borderColor: 'divider',
                                    color: 'error.main',
                                }}
                            >
                                <CloseIcon fontSize="small" />
                                {tr("Cancel")}
                            </MenuItem>
                        </MenuList>
                    </Paper>
                </ClickAwayListener>
            </Portal>
        ),
    };
}
