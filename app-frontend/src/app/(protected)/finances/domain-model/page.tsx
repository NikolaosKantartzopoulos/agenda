'use client';

import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    Button,
    Divider,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import FinancesPageShell from '@/app/(protected)/finances/_components/FinancesPageShell';
export default function FinancesDomainModelPage() {
    const router = useRouter();
    return (
        <FinancesPageShell
            title={tr("Domain model")}
            subtitle={tr("How everything fits together — and why the schema stays flexible as your habits change.")}
            maxWidth={1080}
            actions={(
                <Button
                    onClick={() => router.push('/finances')}
                    startIcon={<ArrowBackIcon />}
                    size="small"
                >

                    {tr("Back")}
                </Button>
            )}
        >
            <Stack spacing={3}>
                <Paper
                    variant="outlined"
                    sx={{
                        p: { xs: 1, md: 2 },
                        overflow: 'auto',
                        bgcolor: 'background.default',
                    }}
                >
                    <Box
                        component="img"
                        src="/finances/domain-model.png"
                        alt={tr("Entity-relationship diagram of the Schedule finances schema")}
                        sx={{
                            display: 'block',
                            width: '100%',
                            minWidth: 720,
                            height: 'auto',
                        }}
                    />
                </Paper>

                <Section title={tr("Core hierarchy")}>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ mb: 2 }}>

                        {tr("Team-scoped finances are organised as a tree. A")} <strong>{tr("category")}</strong>  {tr("defines income vs expense and groups related spending.")} <strong>{tr("Subcategories")}</strong>  {tr("are the labels you actually budget and report against (e.g. Groceries under Food).")}
                    </Typography>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ mb: 2 }}>

                        {tr("A")} <strong>{tr("budget entry")}</strong>  {tr("is the plan: expected annual amount, frequency, optional assignee (team-wide or per user), and notes. It always belongs to one subcategory.")}
                        {' '}<strong>{tr("Transactions")}</strong>  {tr("are actuals — every transaction links to exactly one budget entry, which drives frequency-scoped lists, compare views, and bulk delete rules.")}
                    </Typography>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ m: 0 }}>
                        <strong>{tr("Yearly budgets")}</strong>  {tr("attach planned amounts to budget entries for a fiscal year via")} <code>financial_yearly_budget_lines</code>{tr(". Treasury accounts and snapshots sit beside this tree for cash-on-hand tracking.")}
                    </Typography>
                </Section>

                <Section title={tr("Frequency changes without starting over")}>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ mb: 2 }}>

                        {tr("Real households do not keep the same budgeting style forever. Something you tracked as")}
                        <em>  {tr("per year")}</em>  {tr("(annual insurance, school fees) may later become")} <em>{tr("ongoing")}</em>  {tr("(monthly subscription). A")} <em>{tr("one-off")}</em>  {tr("line might graduate into a recurring budget.")}
                    </Typography>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ mb: 2 }}>

                        {tr("Frequency lives on the")} <strong>{tr("budget entry")}</strong>{tr(", not on the subcategory. You update the entry&apos;s")} <code>frequency</code>  {tr("field; categories and subcategories stay stable. Existing transactions remain tied to that entry and are filtered by the entry&apos;s current frequency in the UI (ongoing / per-year / one-off lists).")}
                    </Typography>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ m: 0 }}>

                        {tr("All entries on the same subcategory share one frequency — the app enforces that when you add or edit entries — so you cannot accidentally mix incompatible plans under one label. When you need a different rhythm, you adjust the entry (or split assignees) instead of rebuilding the whole category tree.")}
                    </Typography>
                </Section>

                <Section title={tr("Denormalised subcategory on transactions")}>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ mb: 2 }}>

                        {tr("Each transaction stores both")} <code>budget_entry_id</code>  {tr("and")} <code>subcategory_id</code>{tr(". The subcategory could be reached through the budget entry, but copying it onto the transaction is intentional denormalisation.")}
                    </Typography>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ mb: 2 }}>

                        {tr("Monthly reports, user spend analytics, category filters, and delete guards query")}{' '}
                        <code>subcategory_id</code>  {tr("directly — without joining through budget entries on every report. That keeps aggregations fast and indexes simple as transaction volume grows.")}
                    </Typography>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ m: 0 }}>

                        {tr("On create, the app sets subcategory from the chosen budget entry so the two stay aligned. The duplicate column is a read-optimised snapshot for analytics, not a second source of truth for planning.")}
                    </Typography>
                </Section>

                <Section title={tr("Designed for long-term use")}>
                    <Typography component="p" variant="body1" color="text.secondary" sx={{ m: 0 }}>

                        {tr("The model separates")} <em>{tr("structure")}</em>  {tr("(categories / subcategories),")} <em>{tr("plans")}</em>  {tr("(budget entries with mutable frequency and assignee), and")} <em>{tr("actuals")}</em>  {tr("(transactions). That split lets you reshape how you track money year by year while keeping history, reports, and yearly budget lines coherent — without migrations or manual data fixes every time your budgeting style evolves.")}
                    </Typography>
                </Section>
            </Stack>
        </FinancesPageShell>
    );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Box>
            <Typography variant="body1" sx={{ fontWeight: 700, mb: 1 }}>
                {title}
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {children}
        </Box>
    );
}
