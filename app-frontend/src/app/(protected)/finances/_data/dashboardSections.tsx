import { translate as tr } from '@/i18n/translate';
import * as React from 'react';
import CategoryIcon from '@mui/icons-material/Category';
import LayersIcon from '@mui/icons-material/Layers';
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined';
import PeopleOutlinedIcon from '@mui/icons-material/PeopleOutlined';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CastleOutlinedIcon from '@mui/icons-material/CastleOutlined';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import EuroIcon from '@mui/icons-material/Euro';
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import MultilineChartIcon from '@mui/icons-material/MultilineChart';
import BarChartIcon from '@mui/icons-material/BarChart';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import { blue, green, red } from '@mui/material/colors';

import { compareDateRange } from '../compare/compareDateRange';
import { monthlyReportQuickHref } from '../reports/monthly-wizard/monthlyReportQuickHref';
import { applyTxDatePreset, toTxDateOnly } from '../transactions/_utils/txDateRange';

const withMonths = (href: string) => `${href.split('?')[0]}?months=12`;

const transactionIconColors = {
    ongoing: { light: blue[800], dark: blue[300] },
    yearly: { light: red[800], dark: red[300] },
    oneOff: { light: green[800], dark: green[300] },
};

function withTransactionRange(href: string) {
    const range = applyTxDatePreset({ label: '', months: 12 }, toTxDateOnly);
    return `${href}?${new URLSearchParams(range).toString()}`;
}

export type FinancesDashboardLink = {
    label: string;
    href: string;
    icon: React.ReactNode;
    iconColor?: { light: string; dark: string };
    twelveMonthHref?: (href: string, teamId: string | null) => string | null;
};

export type FinancesDashboardSection = {
    title: string;
    links: FinancesDashboardLink[];
};

/** Subnav link order — must match the corresponding section on `/finances`. */
export const MONTHLY_WIZARD_HREF = '/finances/reports/monthly-wizard';
const YEAR_VS_MONTH_HREF = '/finances/year-vs-month';
export const ENTRY_SYNC_HREF = '/finances/budget-entries/sync';

export const FINANCES_NAV_LINK_ORDER = {
    insights: [
        '/finances/compare/ongoing',
        MONTHLY_WIZARD_HREF,
        '/finances/analytics/expected-balance',
        '/finances/analytics/users?months=6',
        YEAR_VS_MONTH_HREF,
        '/finances/analytics/yearly-comparisons',
    ],
    setup: [
        '/finances/categories/all',
        '/finances/subcategories/all',
        '/finances/budget-entries/all',
    ],
    budget: [
        '/finances/yearly-budget/create',
        '/finances/yearly-budget/all',
        '/finances/treasury/view',
    ],
    transactions: [
        '/finances/transactions/ongoing/all',
        '/finances/transactions/per-year/all',
        '/finances/transactions/one-off/all',
        '/finances/transactions/all/all',
    ],
    transactionsCreate: [
        '/finances/transactions/ongoing/create',
        '/finances/transactions/per-year/create',
        '/finances/transactions/one-off/create',
    ],
} as const;

export function resolveDashboardNavLinks(
    sectionTitle: string,
    hrefs: readonly string[],
): FinancesDashboardLink[] {
    const byHref = new Map(
        (financesDashboardSections.find((section) => section.title === sectionTitle)?.links ?? []).map(
            (link) => [link.href, link],
        ),
    );

    return hrefs.map((href) => {
        const link = byHref.get(href);
        if (!link) {
            throw new Error(`Missing finances dashboard link: ${sectionTitle} → ${href}`);
        }
        return link;
    });
}

export const financesDashboardSections: FinancesDashboardSection[] = [
    {
        get title() { return tr("Budget analytics"); },
        links: [
            {
                get label() { return tr("Compare ongoing"); },
                href: '/finances/compare/ongoing',
                twelveMonthHref: (href) => `${href}?${new URLSearchParams(compareDateRange(12)).toString()}`,
                icon: <CompareArrowsIcon fontSize="small" />,
            },
            {
                get label() { return tr("Monthly report wizard"); },
                href: MONTHLY_WIZARD_HREF,
                twelveMonthHref: (_href, teamId) => teamId ? monthlyReportQuickHref(teamId, 12) : null,
                icon: <AutoFixHighIcon fontSize="small" />,
            },
            {
                get label() { return tr("Expected balance"); },
                href: '/finances/analytics/expected-balance',
                twelveMonthHref: withMonths,
                icon: <AutoAwesomeIcon fontSize="small" />,
            },
            {
                get label() { return tr("User analytics"); },
                href: '/finances/analytics/users?months=6',
                twelveMonthHref: withMonths,
                icon: <PeopleOutlinedIcon fontSize="small" />,
            },
            {
                get label() { return tr("Year vs month"); },
                href: YEAR_VS_MONTH_HREF,
                icon: <BarChartIcon fontSize="small" />,
            },
            {
                get label() { return tr("Yearly comparisons"); },
                href: '/finances/analytics/yearly-comparisons',
                icon: <MultilineChartIcon fontSize="small" />,
            },
        ],
    },
    {
        get title() { return tr("Models"); },
        links: [
            {
                get label() { return tr("Categories"); },
                href: '/finances/categories/all',
                icon: <CategoryIcon fontSize="small" />,
            },
            {
                get label() { return tr("Subcategories"); },
                href: '/finances/subcategories/all',
                icon: <LayersIcon fontSize="small" />,
            },
            {
                get label() { return tr("Entries"); },
                href: '/finances/budget-entries/all',
                icon: <FolderOpenOutlinedIcon fontSize="small" />,
            },
        ],
    },
    {
        get title() { return tr("Budget"); },
        links: [
            {
                get label() { return tr("Sync entry amounts"); },
                href: ENTRY_SYNC_HREF,
                icon: <SyncAltIcon fontSize="small" />,
            },
            {
                get label() { return tr("Create yearly budget"); },
                href: '/finances/yearly-budget/create',
                icon: <EuroIcon fontSize="small" />,
            },
            {
                get label() { return tr("Yearly budgets"); },
                href: '/finances/yearly-budget/all',
                icon: <EuroIcon fontSize="small" />,
            },
            {
                get label() { return tr("Treasury"); },
                href: '/finances/treasury/view',
                icon: <CastleOutlinedIcon fontSize="small" />,
            },
        ],
    },
    {
        get title() { return tr("Transactions"); },
        links: [
            {
                get label() { return tr("Add ongoing"); },
                href: '/finances/transactions/ongoing/create',
                iconColor: transactionIconColors.ongoing,
                icon: <AddCircleOutlinedIcon fontSize="small" />,
            },
            {
                get label() { return tr("Ongoing transactions"); },
                href: '/finances/transactions/ongoing/all',
                iconColor: transactionIconColors.ongoing,
                twelveMonthHref: withTransactionRange,
                icon: <FolderOpenOutlinedIcon fontSize="small" />,
            },
            {
                get label() { return tr("Add per year"); },
                href: '/finances/transactions/per-year/create',
                iconColor: transactionIconColors.yearly,
                icon: <AddCircleOutlinedIcon fontSize="small" />,
            },
            {
                get label() { return tr("Per year transactions"); },
                href: '/finances/transactions/per-year/all',
                iconColor: transactionIconColors.yearly,
                twelveMonthHref: withTransactionRange,
                icon: <FolderOpenOutlinedIcon fontSize="small" />,
            },
            {
                get label() { return tr("Add one-off"); },
                href: '/finances/transactions/one-off/create',
                iconColor: transactionIconColors.oneOff,
                icon: <AddCircleOutlinedIcon fontSize="small" />,
            },
            {
                get label() { return tr("One-off transactions"); },
                href: '/finances/transactions/one-off/all',
                iconColor: transactionIconColors.oneOff,
                twelveMonthHref: withTransactionRange,
                icon: <FolderOpenOutlinedIcon fontSize="small" />,
            },
            {
                get label() { return tr("All transactions"); },
                href: '/finances/transactions/all/all',
                twelveMonthHref: withTransactionRange,
                icon: <FolderOpenOutlinedIcon fontSize="small" />,
            },
        ],
    },
];
