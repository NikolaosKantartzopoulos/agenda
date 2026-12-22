'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import BarChartIcon from '@mui/icons-material/BarChart';
import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import TableRowsIcon from '@mui/icons-material/TableRows';
import type { FiltersState } from '../../../_components/types';
import TxDateRangePresets from './TxDateRangePresets';
import type { TxKind } from '../_hooks/useTxAllPage';

const titleFor = (k: TxKind) =>
    k === 'all' ? tr("All Transactions") :
        k === 'ongoing' ? tr("All Ongoing Transactions") :
            k === 'one-off' ? tr("All One-off Transactions") :
                tr("All Per-year Transactions");

type Props = {
    kind: TxKind;
    isDesktop: boolean;
    showSummary: boolean;
    setShowSummary: React.Dispatch<React.SetStateAction<boolean>>;
    filters: Pick<FiltersState, 'dateFrom' | 'dateTo'>;
    rangeLabel: string;
    toDateOnly: (d: Date) => string;
    onApplyDatePreset: (patch: Pick<FiltersState, 'dateFrom' | 'dateTo'>) => void;
    listedCount: number;
    llmNotice: 'copied' | 'downloaded' | null;
    onCopyForLlm: () => void;
    onDownloadForLlm: () => void;
};

export default function TxAllHeader({
    kind,
    isDesktop,
    showSummary,
    setShowSummary,
    filters,
    rangeLabel,
    toDateOnly,
    onApplyDatePreset,
    listedCount,
    llmNotice,
    onCopyForLlm,
    onDownloadForLlm,
}: Props) {
    const iconSize = isDesktop ? 'medium' : 'small';
    const longPressTimer = React.useRef<number | null>(null);
    const suppressClick = React.useRef(false);

    const cancelLongPress = React.useCallback(() => {
        if (longPressTimer.current != null) {
            window.clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    }, []);

    React.useEffect(() => cancelLongPress, [cancelLongPress]);

    const copyTitle = llmNotice === 'downloaded'
        ? tr("Downloaded")
        : llmNotice === 'copied'
            ? tr("Copied")
            : tr("Copy listed transactions. Hold to download.");
    const headerActions = (
        <Stack
            direction="row"
            spacing={0.25}
            sx={{ alignItems: 'center', flexShrink: 0, ml: isDesktop ? 0 : 1 }}
        >
            <Tooltip title={showSummary ? tr("Hide summary") : tr("Show summary")}>
                <IconButton
                    aria-label={tr("toggle summary")}
                    size={iconSize}
                    onClick={() => setShowSummary((s) => !s)}
                >
                    {showSummary
                        ? <TableRowsIcon fontSize={iconSize} />
                        : <BarChartIcon fontSize={iconSize} />}
                </IconButton>
            </Tooltip>
            <Tooltip title={copyTitle}>
                <span>
                    <IconButton
                        aria-label={tr("copy transactions for llm")}
                        size={iconSize}
                        disabled={listedCount === 0}
                        sx={{ WebkitTouchCallout: 'none', userSelect: 'none' }}
                        onPointerDown={(event) => {
                            if (event.button !== 0 || listedCount === 0) return;
                            suppressClick.current = false;
                            cancelLongPress();
                            longPressTimer.current = window.setTimeout(() => {
                                longPressTimer.current = null;
                                suppressClick.current = true;
                                onDownloadForLlm();
                            }, 500);
                        }}
                        onPointerUp={cancelLongPress}
                        onPointerLeave={cancelLongPress}
                        onPointerCancel={cancelLongPress}
                        onContextMenu={(event) => event.preventDefault()}
                        onClick={() => {
                            if (suppressClick.current) {
                                suppressClick.current = false;
                                return;
                            }
                            onCopyForLlm();
                        }}
                    >
                        {llmNotice
                            ? <CheckIcon fontSize={iconSize} />
                            : <ContentCopyIcon fontSize={iconSize} />}
                    </IconButton>
                </span>
            </Tooltip>
        </Stack>
    );

    if (isDesktop) {
        return (
            <Stack
                direction="row"
                sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    rowGap: 1
                }}>
                <Stack
                    direction="row"
                    spacing={1}
                    sx={{
                        alignItems: "center",
                        flexShrink: 0
                    }}>
                    <Typography component="h1" variant="body1" sx={{
                        fontWeight: 700
                    }}>
                        {titleFor(kind)}
                    </Typography>
                    {headerActions}
                </Stack>
                <TxDateRangePresets
                    filters={filters}
                    toDateOnly={toDateOnly}
                    onApply={onApplyDatePreset}
                    variant="desktop"
                />
            </Stack>
        );
    }

    return (
        <Stack spacing={1}>
            <TxDateRangePresets
                filters={filters}
                toDateOnly={toDateOnly}
                onApply={onApplyDatePreset}
                variant="mobile"
            />
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography
                    variant="caption"
                    sx={{
                        opacity: 0.75,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                    }}
                    title={rangeLabel}
                >
                    {rangeLabel}
                </Typography>
                {headerActions}
            </Box>
        </Stack>
    );
}
