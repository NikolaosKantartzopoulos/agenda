'use client';

import { translate as tr } from '@/i18n/translate';
import { Link, List, ListItem, ListItemText, Typography } from '@mui/material';

import DemoTourExplainerButton from '@/components/demo/DemoTourExplainerButton';
import { useDemoCalendarTour } from '@/contexts/demo-calendar-tour-context';

const CALENDAR_OPTIMIZATION_DOCS_HREF = '/docs/pages/calendar-page-optimization.html';

export default function DemoCalendarOptimizationTourHint() {
    const { showCalendarOptimizationExplainer } = useDemoCalendarTour();

    return (
        <DemoTourExplainerButton
            show={showCalendarOptimizationExplainer}
            ariaLabel={tr("Learn how the calendar page was optimised")}
            dialogTitle={tr("Calendar — faster without the finances bundle")}
        >
            <Typography variant="body1" sx={{ mb: 2 }}>

                {tr("This page loads your events and series with participant colours — but it no longer pulls the full finances context just to paint chips and strips.")}
            </Typography>

            <Typography variant="body2" sx={{ mb: 2, color: 'text.secondary' }}>

                {tr("Past reminder times for upcoming events are handled by")} <code>CalendarNotificationJob</code>  {tr("— a nightly 03:00&nbsp;UTC cron that rolls past")} <code>notify_datetime</code>  {tr("values forward or clears stale ones.")}
            </Typography>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>

                {tr("Before vs after")}
            </Typography>
            <List dense disablePadding>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Before")}
                        secondary={tr("Calendar called GET /finances/context (~177 ms) via useFinancesUi — only for colorForUser on event cards.")}
                    />
                </ListItem>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("After")}
                        secondary={tr("Team member colours come from auth/me context (already loaded). useTeamUserColors() — no extra HTTP.")}
                    />
                </ListItem>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Request shape")}
                        secondary={tr("Two parallel calendar GETs (~32 ms each): events by time + series strip — down from three requests including finances.")}
                    />
                </ListItem>
            </List>

            <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>

                {tr("Measured on dev (warm Postgres): finances context on /calendar went from")}{' '}
                <b>~177&nbsp;ms</b>  {tr("to")} <b>{tr("not called")}</b>{tr("; slowest domain branch dropped to ~32&nbsp;ms — about")}{' '}
                <b>145&nbsp;ms</b>  {tr("saved vs the old bottleneck.")}
            </Typography>

            <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>

                {tr("Full flow diagram, component list, and profiling notes:")}{' '}
                <Link
                    href={CALENDAR_OPTIMIZATION_DOCS_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ fontWeight: 600 }}
                >

                    {tr("Calendar page load optimisation")}
                </Link>
            </Typography>
        </DemoTourExplainerButton>
    );
}
