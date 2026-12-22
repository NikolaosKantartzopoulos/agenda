'use client';

import {
    useCallback, useEffect, useId, useRef, useState,
    type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode,
} from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, ButtonBase, Link, Paper, Popper, Typography } from '@mui/material';
import type { Instance } from '@popperjs/core';
import NextLink from 'next/link';
import { listOngoingTransactions } from '@/app/(protected)/finances/_api/transactions-api';
import { transactionEditHref } from '@/app/(protected)/finances/transactions/_utils/transactionEditHref';
import { useI18n } from '@/i18n/I18nProvider';
import { translate as tr } from '@/i18n/translate';
import { readableTextColor } from '@/lib/ui/contrast';
import {
    expenseTotalsByNote, padExpenseDateRange, transactionsForExpenseCell, type ExpenseCellSelection, type ExpenseDateRange,
    type ExpensePreviewSubcategory,
} from '../_utils/expense-transaction-preview';

type ActiveExpenseCell = {
    anchor: HTMLElement;
    selection: ExpenseCellSelection;
    activation: 'hover' | 'keyboard' | 'press';
};

const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_LIMIT = 10;
const PREVIEW_WIDTH = 300;
const SUBCATEGORY_WIDTH = 112;
const COLUMN_GAP = 8;
const SUBCATEGORY_SPACE = SUBCATEGORY_WIDTH + COLUMN_GAP;

function useExpensePreviewLongPress() {
    const press = useRef<{
        pointerId: number;
        x: number;
        y: number;
        anchor: HTMLElement;
        touch: boolean;
        timer: ReturnType<typeof setTimeout>;
        activate: () => void;
    } | null>(null);
    const suppressClick = useRef<{ anchor: HTMLElement; touch: boolean } | null>(null);
    const cancelPress = useCallback(() => {
        if (press.current) clearTimeout(press.current.timer);
        press.current = null;
    }, []);

    useEffect(() => cancelPress, [cancelPress]);

    return function longPressHandlers(onLongPress: (anchor: HTMLElement) => void) {
        function endPress(event: ReactPointerEvent<HTMLElement>) {
            if (press.current?.pointerId === event.pointerId) cancelPress();
        }

        return {
            onPointerDown(event: ReactPointerEvent<HTMLElement>) {
                if (!event.isPrimary || event.button !== 0) return;
                cancelPress();
                suppressClick.current = null;
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

                const anchor = event.currentTarget;
                const touch = event.pointerType !== 'mouse';
                const activate = () => {
                    cancelPress();
                    suppressClick.current = { anchor, touch };
                    onLongPress(anchor);
                };
                press.current = {
                    pointerId: event.pointerId, x: event.clientX, y: event.clientY, anchor, touch, activate,
                    timer: setTimeout(activate, LONG_PRESS_MS),
                };
            },
            onPointerMove(event: ReactPointerEvent<HTMLElement>) {
                const pending = press.current;
                if (pending?.pointerId === event.pointerId &&
                    Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > LONG_PRESS_MOVE_LIMIT) {
                    cancelPress();
                }
            },
            onPointerUp: endPress,
            onPointerCancel: endPress,
            onPointerLeave: endPress,
            onContextMenu(event: ReactMouseEvent<HTMLElement>) {
                const pending = press.current;
                const fired = suppressClick.current;
                if (pending?.touch && pending.anchor === event.currentTarget) {
                    event.preventDefault();
                    pending.activate();
                } else if (fired?.touch && fired.anchor === event.currentTarget) {
                    event.preventDefault();
                }
            },
            onClickCapture(event: ReactMouseEvent<HTMLElement>) {
                if (suppressClick.current?.anchor !== event.currentTarget) return;
                suppressClick.current = null;
                event.preventDefault();
                event.stopPropagation();
            },
            onKeyDownCapture(event: React.KeyboardEvent<HTMLElement>) {
                if (event.key === 'Enter' || event.key === ' ') suppressClick.current = null;
            },
            onDragStart(event: React.DragEvent<HTMLElement>) {
                event.preventDefault();
            },
        };
    };
}

export function useExpenseTransactionPreview() {
    const popupId = useId();
    const [active, setActive] = useState<ActiveExpenseCell | null>(null);
    const panel = useRef<HTMLDivElement | null>(null);
    const setPanelElement = useCallback((element: HTMLDivElement | null) => {
        panel.current = element;
    }, []);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const longPressHandlers = useExpensePreviewLongPress();

    const cancelTimer = useCallback(() => {
        if (timer.current !== null) clearTimeout(timer.current);
        timer.current = null;
    }, []);

    const close = useCallback(() => {
        cancelTimer();
        setActive(null);
    }, [cancelTimer]);

    function show(anchor: HTMLElement, selection: ExpenseCellSelection, activation: ActiveExpenseCell['activation']) {
        if (activation === 'hover' && active?.activation === 'press') return;
        cancelTimer();
        const open = () => setActive({ anchor, selection, activation });
        if (activation !== 'hover') open();
        else timer.current = setTimeout(open, 140);
    }

    function scheduleClose() {
        if (active?.activation === 'press') return;
        cancelTimer();
        timer.current = setTimeout(() => {
            if (!panel.current?.contains(document.activeElement)) close();
        }, 300);
    }

    useEffect(() => cancelTimer, [cancelTimer]);
    useEffect(() => {
        if (!active) return;

        function onEscape(event: KeyboardEvent) {
            if (event.key !== 'Escape') return;
            if (panel.current?.contains(document.activeElement)) active?.anchor.focus({ preventScroll: true });
            close();
        }

        function onOutsidePress(event: PointerEvent) {
            if (!(event.target instanceof Node)) return;
            if (!active?.anchor.contains(event.target) && !panel.current?.contains(event.target)) close();
        }

        document.addEventListener('keydown', onEscape);
        document.addEventListener('pointerdown', onOutsidePress, true);
        return () => {
            document.removeEventListener('keydown', onEscape);
            document.removeEventListener('pointerdown', onOutsidePress, true);
        };
    }, [active, close]);

    return { popupId, active, setPanelElement, show, close, scheduleClose, cancelTimer, longPressHandlers };
}

export type ExpensePreview = ReturnType<typeof useExpenseTransactionPreview>;

export function ExpensePreviewTrigger({
    preview, selection, id, href, children, compact = false, align = 'right', ariaLabel,
}: {
    preview: ExpensePreview;
    selection: ExpenseCellSelection;
    id: string;
    href?: string;
    children: ReactNode;
    compact?: boolean;
    align?: 'left' | 'right';
    ariaLabel?: string;
}) {
    const expanded = preview.active?.anchor.id === id;
    const longPress = preview.longPressHandlers((anchor) => preview.show(anchor, selection, 'press'));
    const triggerProps = {
        ...longPress,
        id,
        'aria-label': ariaLabel,
        'aria-haspopup': 'dialog' as const,
        'aria-expanded': expanded,
        'aria-controls': expanded ? preview.popupId : undefined,
        onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => {
            if (event.pointerType === 'mouse') preview.show(event.currentTarget, selection, 'hover');
        },
        onPointerLeave: (event: ReactPointerEvent<HTMLElement>) => {
            longPress.onPointerLeave(event);
            if (event.pointerType === 'mouse') preview.scheduleClose();
        },
        sx: {
            display: 'flex', justifyContent: align === 'left' ? 'flex-start' : 'flex-end', width: '100%',
            px: compact ? 0 : 0.75, py: compact ? 0 : 0.5,
            color: 'inherit', fontFamily: 'inherit', fontSize: 'inherit', fontWeight: 'inherit',
            WebkitTouchCallout: 'none', userSelect: 'none', touchAction: 'manipulation',
            ...(compact && href && { '&:hover': { textDecoration: 'underline' } }),
            '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: '-2px' },
        },
    };

    return href ? (
        <ButtonBase {...triggerProps} component={NextLink} href={href} prefetch={false}
            aria-keyshortcuts="ArrowDown" onKeyDown={(event) => {
                if (event.key !== 'ArrowDown') return;
                event.preventDefault();
                preview.show(event.currentTarget, selection, 'keyboard');
            }}>
            {children}
        </ButtonBase>
    ) : (
        <ButtonBase {...triggerProps} onClick={(event) => preview.show(event.currentTarget, selection, 'keyboard')}>
            {children}
        </ButtonBase>
    );
}

export default function ExpenseTransactionPreview({
    preview, teamId, money, dateFormatter, fetchRange,
}: {
    preview: ExpensePreview;
    teamId?: string | null;
    money: Intl.NumberFormat;
    dateFormatter: Intl.DateTimeFormat;
    fetchRange?: ExpenseDateRange;
}) {
    const { active, setPanelElement } = preview;
    const popper = useRef<Instance | null>(null);
    const resizeObserver = useRef<ResizeObserver | null>(null);
    const setPanel = useCallback((element: HTMLDivElement | null) => {
        setPanelElement(element);
        resizeObserver.current?.disconnect();
        if (!element) return;
        if (active?.activation === 'keyboard') element.focus({ preventScroll: true });
        resizeObserver.current = new ResizeObserver(() => void popper.current?.update());
        resizeObserver.current.observe(element);
    }, [setPanelElement, active]);

    if (!active) return null;

    return (
        <Popper open anchorEl={active.anchor} placement="bottom-end" popperRef={popper}
            popperOptions={{ strategy: 'fixed' }}
            sx={{ zIndex: (theme) => theme.zIndex.tooltip, pointerEvents: 'none' }}
            modifiers={[
                { name: 'offset', options: { offset: [0, 10] } },
                { name: 'flip', options: { fallbackPlacements: ['top-end', 'right-start', 'left-start'], padding: 8 } },
                // Allow lateral adjustment without pushing the popup back across its anchor.
                { name: 'preventOverflow', options: { padding: 8, altAxis: false } },
            ]}>
            <Paper ref={setPanel} id={preview.popupId} role="dialog" aria-label={active.selection.heading ?? tr("Transactions")}
                tabIndex={-1} elevation={6}
                onPointerEnter={preview.cancelTimer}
                onPointerLeave={preview.scheduleClose}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) preview.scheduleClose();
                }}
                sx={{
                    width: active.selection.resolveSubcategory ? 'max-content' : PREVIEW_WIDTH,
                    maxWidth: 'calc(100vw - 16px)', overflow: 'hidden', pointerEvents: 'auto',
                    border: 1, borderColor: 'divider',
                }}>
                {active.selection.heading && (
                    <Typography component="div" variant="subtitle2" sx={{ px: 1, py: 0.75, borderBottom: 1, borderColor: 'divider' }}>
                        {active.selection.heading}
                    </Typography>
                )}
                <PreviewContents teamId={teamId} selection={active.selection} money={money} dateFormatter={dateFormatter} fetchRange={fetchRange} />
            </Paper>
        </Popper>
    );
}

function PreviewContents({
    teamId, selection, money, dateFormatter, fetchRange,
}: {
    teamId?: string | null;
    selection: ExpenseCellSelection;
    money: Intl.NumberFormat;
    dateFormatter: Intl.DateTimeFormat;
    fetchRange?: ExpenseDateRange;
}) {
    const { locale } = useI18n();
    const { filters, range, averageMonths, averageParts, reportedAmount, resolveSubcategory } = selection;
    const { transactionType = 'EXPENSE', annualBudgetAmount } = selection;
    const parts = averageParts ?? (averageMonths ? [{ amount: reportedAmount, months: averageMonths }] : []);
    const average = parts.reduce((sum, { amount, months }) => sum + amount / months, 0);
    const categoryId = filters?.categoryId;
    const year = range?.dateFrom.slice(0, 4);
    const queryRange = fetchRange ?? (year ? { dateFrom: `${year}-01-01`, dateTo: `${year}-12-31` } : undefined);
    const padded = queryRange && padExpenseDateRange(queryRange);
    const canLoad = !!(teamId && categoryId && range && padded);
    const { data, isPending, isError } = useQuery({
        queryKey: ['tx', teamId, 'ongoing', 'expense-preview', transactionType, categoryId, padded?.dateFrom, padded?.dateTo],
        queryFn: ({ signal }) => listOngoingTransactions({ categoryId: categoryId!, type: transactionType }, padded!.dateFrom, padded!.dateTo, signal),
        enabled: canLoad,
        placeholderData: undefined,
        staleTime: 2 * 60_000,
    });
    const transactions = transactionsForExpenseCell(data ?? [], selection, dateFormatter).map((tx) => ({
        ...tx,
        subcategory: tx.subcategoryId ? resolveSubcategory?.(tx.subcategoryId) : undefined,
    }));
    const totalsByNote = expenseTotalsByNote(transactions);
    const transactionTotal = transactions.reduce((sum, tx) => sum + Math.abs(Number(tx.amount)), 0);
    const difference = Math.round(reportedAmount * 100) - Math.round(transactionTotal * 100)
        - Math.round((annualBudgetAmount ?? 0) * 100);
    const columns = resolveSubcategory ? `minmax(${SUBCATEGORY_WIDTH}px, 1fr) 72px minmax(0, 2fr)` : '72px minmax(0, 1fr)';
    const rowSx = {
        display: 'grid', gridTemplateColumns: columns, alignItems: 'start', gap: `${COLUMN_GAP}px`,
        px: 1, py: 0.5, fontSize: '0.75rem', borderBottom: 1, borderColor: 'divider',
    } as const;
    const amountSx = { textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 600 } as const;
    const noteSx = { whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' } as const;
    const status = !canLoad ? tr("Transaction details unavailable.", [], locale)
        : isPending ? tr("Loading…", [], locale)
        : isError ? tr("Could not load transactions.", [], locale)
        : !transactions.length ? tr("No transactions", [], locale) : null;

    function subcategoryCell(subcategories: ExpensePreviewSubcategory[]) {
        return (
            <Box component="span" title={subcategories.map(({ name }) => name).join(' · ') || undefined}
                sx={{ display: 'flex', alignItems: 'center', gap: 0.5, overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {subcategories.map(({ name, color }) => (
                    <Box component="span" key={name}
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
                        {color && (
                            <Box component="span" aria-hidden sx={{
                                width: 7, height: 7, flexShrink: 0, borderRadius: '50%', bgcolor: color,
                            }} />
                        )}
                        <Box component="span" sx={(theme) => ({
                            overflow: 'hidden', textOverflow: 'ellipsis',
                            color: color ? readableTextColor(color, theme.palette.background.paper) : undefined,
                        })}>{name}</Box>
                    </Box>
                ))}
            </Box>
        );
    }

    return (
        <Box sx={resolveSubcategory ? { overflowX: 'auto' } : undefined}>
            <Box sx={resolveSubcategory ? {
                // Preserve the note column's width on narrow screens so adding this column cannot wrap notes further.
                minWidth: `calc(min(${PREVIEW_WIDTH - 2}px, 100vw - 18px) + ${SUBCATEGORY_SPACE}px)`,
            } : undefined}>
                <Box sx={{ display: 'grid', gridTemplateColumns: columns, gap: `${COLUMN_GAP}px`, px: 1, py: 0.5,
                    borderBottom: 1, borderColor: 'divider', bgcolor: 'action.hover', fontSize: '0.75rem', fontWeight: 700 }}>
                    {resolveSubcategory && <Box sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {tr("Subcategory", [], locale)}
                    </Box>}
                    <Box sx={{ textAlign: 'right' }}>{tr("Amount", [], locale)}</Box>
                    <Box>{tr("Note", [], locale)}</Box>
                </Box>
                <Box sx={{ maxHeight: 'min(220px, 42vh)', overflowY: 'auto', overscrollBehavior: 'contain' }}>
                    {status && <Typography role="status" variant="caption" component="div" sx={{ px: 1, py: 0.75 }}>{status}</Typography>}
                    {transactions.map((tx) => (
                        <Link key={tx.id} component={NextLink} href={transactionEditHref('ongoing', tx)}
                            prefetch={false} underline="none" color="inherit"
                            sx={{ ...rowSx, '&:hover, &:focus-visible': { bgcolor: 'action.hover' } }}>
                            {resolveSubcategory && subcategoryCell(tx.subcategory ? [tx.subcategory] : [])}
                            <Box component="span" sx={amountSx}>
                                {money.format(Math.abs(Number(tx.amount)))}
                            </Box>
                            <Box component="span" sx={noteSx}>{tx.note?.trim() || '—'}</Box>
                        </Link>
                    ))}
                </Box>
                {canLoad && !isPending && !isError && (difference !== 0 || parts.length > 0 || !!annualBudgetAmount) && (
                    <Box sx={{ px: 1, py: 0.5, bgcolor: 'action.hover', fontSize: '0.75rem' }}>
                        {!!annualBudgetAmount && (
                            <Box>{tr("Annual budget allocation", [], locale)} {money.format(annualBudgetAmount)}</Box>
                        )}
                        {difference !== 0 && (
                            <Box>{tr("Difference from report", [], locale)} {money.format(difference / 100)}</Box>
                        )}
                        {parts.length > 0 && (
                            <Box>
                                {parts.map(({ amount, months }) => `${money.format(amount)} ÷ ${months}`).join(' + ')}
                                {' = '}{money.format(average)}
                            </Box>
                        )}
                    </Box>
                )}
                {totalsByNote.length > 0 && (
                    <Box component="section" aria-label={tr("Totals by note", [], locale)}>
                        <Box sx={{ px: 1, py: 0.5, bgcolor: 'action.hover', borderTop: 1, borderBottom: 1,
                            borderColor: 'divider', fontSize: '0.75rem', fontWeight: 700 }}>
                            {tr("Totals by note", [], locale)}
                        </Box>
                        <Box sx={{ maxHeight: 'min(112px, 22vh)', overflowY: 'auto', overscrollBehavior: 'contain' }}>
                            {totalsByNote.map(({ note, amount, subcategories }) => (
                                <Box key={note} sx={rowSx}>
                                    {resolveSubcategory && subcategoryCell(subcategories)}
                                    <Box component="span" sx={amountSx}>{money.format(amount)}</Box>
                                    <Box component="span" sx={noteSx}>{note || '—'}</Box>
                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}
            </Box>
        </Box>
    );
}
