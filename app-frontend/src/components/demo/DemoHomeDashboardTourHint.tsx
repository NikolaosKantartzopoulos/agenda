'use client';

import { translate as tr } from '@/i18n/translate';
import { Box, Link, List, ListItem, ListItemText, Typography } from '@mui/material';

import DemoTourExplainerButton from '@/components/demo/DemoTourExplainerButton';

const HOME_OPTIMIZATION_DOCS_HREF = '/docs/pages/home-page-optimization.html';

export default function DemoHomeDashboardTourHint() {
    return (
        <DemoTourExplainerButton
            show
            label={tr("Home speed story")}
            ariaLabel={tr("Learn how the home page loads its data")}
            dialogTitle={tr("One request, three widgets")}
            wrapperSx={{
                position: 'fixed',
                right: 'calc(16px + env(safe-area-inset-right, 0px))',
                bottom: 'calc(16px + env(safe-area-inset-bottom, 0px))',
            }}
        >
            <Typography variant="body1" sx={{ mb: 2 }}>

                {tr("One dashboard API call supplies today’s agenda, quick-add suggestions, and recent ongoing transactions.")}
            </Typography>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>

                {tr("What the backend bundles")}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>
                <code>GET /api/v1/home/dashboard</code>  {tr("aggregates, in one server transaction:")}
            </Typography>
            <List dense disablePadding>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Today's calendar events and notify-today reminders")}
                        secondary={tr("Calendar module — merged home-today query instead of two separate calls.")}
                    />
                </ListItem>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Top ongoing transaction picks for quick-add")}
                        secondary={tr("Finances module — ranked shortcuts for the grid.")}
                    />
                </ListItem>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("Latest ongoing transactions and finances context")}
                        secondary={tr("Labels, colours, and category maps shared across widgets without a second context fetch.")}
                    />
                </ListItem>
            </List>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mt: 2, mb: 1 }}>

                {tr("Why it feels faster")}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>

                {tr("In the original benchmark, the home route made")} <b>{tr("five parallel client requests")}</b>  {tr("plus SSR auth (~356&nbsp;ms on the critical path). After the BFF, entity-graph tuning, and a single")}{' '}
                <code>HomeDashboardProvider</code>  {tr("on the frontend, the measured critical path dropped to")}{' '}
                <b>211&nbsp;ms</b>  {tr("with")} <b>{tr("two")}</b>  {tr("HTTP calls (SSR me context + one dashboard bundle) — roughly")}{' '}
                <b>{tr("41% faster and 67% fewer requests")}</b>  {tr("on the critical path.")}
            </Typography>

            <Box
                sx={{
                    mt: 2,
                    p: 1.5,
                    borderRadius: 1.5,
                    bgcolor: 'action.hover',
                }}
            >
                <Typography variant="body2">

                    {tr("Full case study with timings, SQL/query work, and frontend refactor details:")}{' '}
                    <Link
                        href={HOME_OPTIMIZATION_DOCS_HREF}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ fontWeight: 600 }}
                    >

                        {tr("Home page load optimisation")}
                    </Link>
                </Typography>
            </Box>
        </DemoTourExplainerButton>
    );
}
