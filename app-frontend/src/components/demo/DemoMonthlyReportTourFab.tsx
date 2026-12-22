'use client';

import { translate as tr } from '@/i18n/translate';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import {
    Box,
    Link,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Typography,
} from '@mui/material';

import DemoTourExplainerButton from '@/components/demo/DemoTourExplainerButton';
import { useDemoFinancesTour } from '@/contexts/demo-finances-tour-context';

const SARGABILITY_DOCS_HREF = '/docs/pages/explain-analyze-sargability.html';

export default function DemoMonthlyReportTourFab() {
    const { showViewExplainer } = useDemoFinancesTour();

    return (
        <DemoTourExplainerButton
            show={showViewExplainer}
            label={tr("Sargability Speed story")}
            ariaLabel={tr("Learn about this monthly report")}
            dialogTitle={tr("Your monthly report at a glance")}
        >
            <Typography variant="body1" sx={{ mb: 2 }}>

                {tr("This page displays aggregated finances for the date range selected in the report wizard.")}
            </Typography>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>

                {tr("Built for speed")}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>

                {tr("The backend builds this view via")}{' '}
                <code>POST /api/v1/finances/analytics/reports/monthly/build</code>{tr(", loading transactions in your date range through index-friendly filters on")}{' '}
                <code>idx_tx_team_date</code>{tr(". Results are cached (")}<code>@Cacheable</code>  {tr("on")}{' '}
                <code>MonthlyReportService</code>{tr(") by team, report settings, and time zone. Finance changes can invalidate cached reports.")}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, color: 'text.secondary' }}>

                {tr("The same finances reporting stack was optimised for")} <strong>{tr("sargability")}</strong>  {tr("— rewriting date predicates so PostgreSQL uses an index scan instead of reading every row. On a representative aggregation query,")} <code>EXPLAIN ANALYZE</code>  {tr("went from a sequential scan (795 rows discarded) at")} <b>2.526&nbsp;ms</b>  {tr("to an index scan at")} <b>0.911&nbsp;ms</b>{' '}
                <strong>{tr("(~65% faster)")}</strong>{tr(". The index locates the matching range, and the query still processes the rows in that range.")}
            </Typography>

            <Box
                sx={{
                    mb: 2,
                    p: 1.5,
                    borderRadius: 1.5,
                    bgcolor: 'action.hover',
                }}
            >
                <Typography variant="body2">

                    {tr("Full EXPLAIN ANALYZE walkthrough, before/after plans, and codebase pointers:")}{' '}
                    <Link
                        href={SARGABILITY_DOCS_HREF}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ fontWeight: 600 }}
                    >

                        {tr("EXPLAIN ANALYZE &amp; sargability")}
                    </Link>
                </Typography>
            </Box>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>

                {tr("How the data gets here")}
            </Typography>
            <List dense disablePadding>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("You create categories, subcategories, and budget entries.")}
                        secondary={tr("Budget entries can be per year, one-off, or ongoing.")}
                    />
                </ListItem>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("You assign budget amounts for a year or across years.")}
                        secondary={tr("Yearly budgets and transactions feed the report pipeline.")}
                    />
                </ListItem>
                <ListItem disableGutters sx={{ alignItems: 'flex-start' }}>
                    <ListItemText
                        primary={tr("The app aggregates everything for the range you chose.")}
                        secondary={tr("Aggregation rules (per-year income, one-off expenses, and so on) are set on the wizard screen before this view.")}
                    />
                </ListItem>
            </List>

            <Box
                sx={{
                    mt: 2,
                    p: 1.5,
                    borderRadius: 1.5,
                    bgcolor: 'action.hover',
                    display: 'flex',
                    gap: 1,
                    alignItems: 'flex-start',
                }}
            >
                <ListItemIcon sx={{ minWidth: 32, mt: 0.25 }}>
                    <TouchAppOutlinedIcon fontSize="small" color="primary" />
                </ListItemIcon>
                <Typography variant="body2">

                    {tr("Interactive charts and report cells let you drill into categories, subcategories, and history.")}
                </Typography>
            </Box>
        </DemoTourExplainerButton>
    );
}
