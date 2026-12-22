'use client';

import { translate as tr } from '@/i18n/translate';
import { Link, List, ListItem, ListItemText, Typography } from '@mui/material';

import DemoTourExplainerButton from '@/components/demo/DemoTourExplainerButton';
import { useDemoHealthTour } from '@/contexts/demo-health-tour-context';

const HEALTH_MODULE_DOCS_HREF = '/docs/pages/modules/health.html';

export default function DemoHealthGraphsTourHint() {
    const { showHealthGraphsExplainer } = useDemoHealthTour();

    return (
        <DemoTourExplainerButton
            show={showHealthGraphsExplainer}
            label={tr("Frontend cache, less requests to backend")}
            ariaLabel={tr("Learn how health graphs use frontend cache and fewer backend requests")}
            dialogTitle={tr("Health graphs — where the numbers come from")}
        >
            <Typography variant="body1" sx={{ mb: 2 }}>

                {tr("This page turns your daily logs into charts for the date range you pick above —")}{' '}
                <b>{tr("thin backend, expressive frontend")}</b>{tr(": the server stores facts; the client owns how they are sliced, coloured, and compared over time.")}
            </Typography>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>

                {tr("Backend vs frontend")}
            </Typography>
            <List dense disablePadding>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Backend")}
                        secondary={tr("Stores and returns individual daily logs (one row per date, composite key team + user + log_date) — no chart aggregation endpoint.")}
                    />
                </ListItem>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Frontend")}
                        secondary={tr("TanStack Query treats preset log results, targets, and macro ranges as fresh for five minutes. Custom date results are discarded when their query becomes inactive.")}
                    />
                </ListItem>
            </List>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mt: 2, mb: 1 }}>

                {tr("Why charts live on the frontend")}
            </Typography>
            <List dense disablePadding>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Same raw logs as the list page")}
                        secondary={tr("Logs, Graphs, Cycling, and Running share the selected daily-log results through the Health layout. Saving changes invalidates the affected log queries.")}
                    />
                </ListItem>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Shared domain colours")}
                        secondary={tr("balanceChartColor() reuses balanceCellStyle() from healthColors.ts — balance bars and table cells use the same calorieBalance() rules (±350 kcal maintenance band).")}
                    />
                </ListItem>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Charts adapt to your data")}
                        secondary={tr("Charts show an empty state when data is missing. Some lines connect across dates without data, and heart-rate zones are shown as percentages for comparison.")}
                    />
                </ListItem>
            </List>

            <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>

                {tr("Module wiring, composite keys, and Chart.js utilities:")}{' '}
                <Link
                    href={HEALTH_MODULE_DOCS_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ fontWeight: 600 }}
                >

                    {tr("Health module")}
                </Link>
                .
            </Typography>
        </DemoTourExplainerButton>
    );
}
