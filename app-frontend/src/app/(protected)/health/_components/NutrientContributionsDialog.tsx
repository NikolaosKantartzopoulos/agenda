'use client';

import { Fragment, useId, useState, type ReactElement, type ReactNode } from 'react';
import {
    Button, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, Table, TableBody,
    TableCell, TableHead, TableRow, Tooltip, Typography,
} from '@mui/material';

import { getAppLocale } from '@/i18n/locale';
import { translate as tr } from '@/i18n/translate';
import type { NutritionSection } from '../_types/health-types';
import { dailyFoodContributions, type FoodNutrientKey } from '../_utils/dailyNutrients';

export type NutrientContribution = {
    key: FoodNutrientKey;
    label: string;
    unit: string;
    target: number | null;
};

export function NutrientContributionDetails({ nutrition, nutrient }: {
    nutrition: NutritionSection;
    nutrient: NutrientContribution;
}) {
    const { key, unit, target } = nutrient;
    const { rows, partial } = dailyFoodContributions(nutrition, key, target);
    // Amount ratios are the same as daily percentage ratios because the target is shared.
    const largestAmount = rows[0]?.amount ?? 1;
    const format = new Intl.NumberFormat(getAppLocale(), { maximumFractionDigits: 2 });
    const formatPositive = (value: number) => value < 0.01 ? `<${format.format(0.01)}` : format.format(value);
    const hasTarget = target != null && Number.isFinite(target) && target > 0;

    return (
        <>
            <Typography variant="body2" color="text.secondary">
                {hasTarget
                    ? tr("Daily reference · 100% = {0} {1}", [format.format(target), unit])
                    : tr("No daily target is set for this nutrient.")}
            </Typography>
            {rows.length > 0 ? (
                <Table size="small" sx={{ mt: 1, '& td, & th': { px: 0.75 } }}>
                    <TableHead>
                        <TableRow>
                            <TableCell>{tr("Food")}</TableCell>
                            <TableCell align="right">{tr("Amount")}</TableCell>
                            <TableCell align="right">{tr("% of daily reference")}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {rows.map(({ id, label, amount, percent }) => (
                            <Fragment key={id}>
                                <TableRow sx={{ '& > *': { borderBottom: 0, pb: 0.5 } }}>
                                    <TableCell component="th" scope="row" sx={{ overflowWrap: 'anywhere' }}>{label}</TableCell>
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        {formatPositive(amount)} {unit}
                                    </TableCell>
                                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                        {percent == null ? '—' : `${formatPositive(percent)}%`}
                                    </TableCell>
                                </TableRow>
                                <TableRow aria-hidden="true">
                                    <TableCell colSpan={3} sx={{ pt: 0, pb: 0.75 }}>
                                        <LinearProgress
                                            variant="determinate"
                                            value={amount / largestAmount * 100}
                                            sx={{ height: 4, borderRadius: 2 }}
                                        />
                                    </TableCell>
                                </TableRow>
                            </Fragment>
                        ))}
                    </TableBody>
                </Table>
            ) : (
                <Typography variant="body2" sx={{ mt: 1 }}>{tr("No recorded food contributions.")}</Typography>
            )}
            {partial && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {tr("Some foods are missing recorded values for this nutrient.")}
                </Typography>
            )}
        </>
    );
}

function BreakdownDialog({ label, children, onClose }: {
    label: string;
    children: ReactNode;
    onClose: () => void;
}) {
    const titleId = useId();
    return (
        <Dialog open onClose={onClose} aria-labelledby={titleId} fullWidth maxWidth="sm">
            <DialogTitle id={titleId}>{label}</DialogTitle>
            <DialogContent dividers sx={{ px: { xs: 1.5, sm: 3 } }}>
                {children}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>{tr("Close")}</Button>
            </DialogActions>
        </Dialog>
    );
}

type ContributionTriggerProps = { onClick: () => void; 'aria-haspopup': 'dialog' };
type RenderTrigger = (props: ContributionTriggerProps, previewOpen: boolean) => ReactElement;
export type RenderContributionTrigger = (
    metric: NutrientContribution,
    render: RenderTrigger,
    reading?: string,
) => ReactElement;

export function useBreakdownPreview<Metric extends { label: string }>(renderDetails: (metric: Metric) => ReactNode) {
    const [selection, setSelection] = useState<Metric | null>(null);
    const [previewKey, setPreviewKey] = useState<string | null>(null);
    const renderBreakdownTrigger = (triggerKey: string, metric: Metric, render: RenderTrigger, reading?: string) => {
        const previewOpen = selection === null && previewKey === triggerKey;
        return (
            <Tooltip
                key={triggerKey}
                describeChild
                disableTouchListener
                enterDelay={250}
                enterNextDelay={250}
                leaveDelay={150}
                open={previewOpen}
                onOpen={() => {
                    if (selection === null) setPreviewKey(triggerKey);
                }}
                onClose={() => setPreviewKey((key) => key === triggerKey ? null : key)}
                placement="bottom-start"
                slotProps={{
                    tooltip: {
                        sx: {
                            bgcolor: 'background.paper',
                            color: 'text.primary',
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 2,
                            boxShadow: 4,
                            maxWidth: 'min(460px, calc(100vw - 32px))',
                            maxHeight: 'min(55vh, 360px)',
                            overflowY: 'auto',
                            overscrollBehavior: 'contain',
                            p: 1.5,
                        },
                    },
                }}
                title={
                    <>
                        <Typography variant="subtitle2">{metric.label}</Typography>
                        {reading && <Typography variant="body2">{reading}</Typography>}
                        {renderDetails(metric)}
                    </>
                }
            >
                {render({
                    'aria-haspopup': 'dialog',
                    onClick: () => {
                        setPreviewKey(null);
                        setSelection(metric);
                    },
                }, previewOpen)}
            </Tooltip>
        );
    };
    const breakdownDialog = selection && (
        <BreakdownDialog label={selection.label} onClose={() => setSelection(null)}>
            {renderDetails(selection)}
        </BreakdownDialog>
    );
    return { renderBreakdownTrigger, breakdownDialog };
}

export function useNutrientContributions(nutrition: NutritionSection) {
    const { renderBreakdownTrigger, breakdownDialog } = useBreakdownPreview((nutrient: NutrientContribution) => (
        <NutrientContributionDetails nutrition={nutrition} nutrient={nutrient} />
    ));
    const renderContributionTrigger: RenderContributionTrigger = (metric, render, reading) =>
        renderBreakdownTrigger(metric.key, metric, render, reading);
    return { renderContributionTrigger, contributionDialog: breakdownDialog };
}
