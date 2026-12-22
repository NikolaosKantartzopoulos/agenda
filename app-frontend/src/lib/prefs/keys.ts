/** localStorage keys for UI preference toggles — `<module>:<feature>:<preference>`. */

export const PREF_KEYS = {
    uiLanguage: 'ui:language',
    uiColorScheme: 'ui:colorScheme',
    uiTextSize: 'ui:textSize',
    uiHeaderSize: 'ui:headerSize',
    uiSmallTextSize: 'ui:smallTextSize',
    navbarLinks: 'ui:navbar:links',

    shoppingMainFilter: 'shopping:main:filter',
    shoppingMainFlatMode: 'shopping:main:flatMode',
    shoppingMainItemLayout: 'shopping:main:itemLayout',
    shoppingMainGridItemsLeftAligned: 'shopping:main:gridItemsLeftAligned',
    shoppingMainCategoryColumns: 'shopping:main:categoryColumns',
    shoppingMainTallItems: 'shopping:main:tallItems',

    recipesWrapEntries: 'recipes:list:wrapEntries',
    recipesBodyTextSizePercent: 'recipes:detail:bodyTextSizePercent',

    notesViewMode: 'notes:viewMode',
    notesHomeShowArchived: 'notes:home:showArchived',
    notesFolderShowArchived: 'notes:folder:showArchived',

    calendarListSortMode: 'calendar:list:sortMode',
    calendarListPastFilter: 'calendar:list:pastFilter',
    calendarListParticipantFilter: 'calendar:list:participantFilter',
    calendarEventViewMode: 'calendar:eventViewMode',
    calendarSeriesShowPast: 'calendar:series:showPast',
    calendarSeriesParticipantFilter: 'calendar:series:participantFilter',
    calendarSeriesDetailPastFilter: 'calendar:series-detail:pastFilter',
    calendarSeriesDetailParticipantFilter: 'calendar:series-detail:participantFilter',

    infoSeasonalProduceTypeFilter: 'info:seasonal-produce:typeFilter',

    healthDateRange: 'health:dateRange',
    healthNutritionBarTextSize: 'health:nutrition:barTextSize',
    healthMealFoodFilters: 'health:meals:foodFilters',
    healthFoodComparisonHiddenColumns: 'health:food-comparison:hiddenColumns',
    healthFoodComparisonCatalog: 'health:food-comparison:catalog',
    healthFoodEntriesViewMode: 'health:food-entries:viewMode',
    healthCyclingAggregateMode: 'health:cycling:aggregateMode',
    healthCyclingMinRideCount: 'health:cycling:minRideCount',
    healthRunningAggregateMode: 'health:running:aggregateMode',
    healthRunningMinRideCount: 'health:running:minRideCount',

    financesTreasuryViewMode: 'finances:treasury:viewMode',
    financesTreasuryGraphShowAccountLines: 'finances:treasury:graphs:showAccountLines',
    financesTreasuryGraphFillColors: 'finances:treasury:graphs:fillColors',
    financesTreasuryGraphFullWidth: 'finances:treasury:graphs:fullWidth',
    financesTreasuryGraphFullHeight: 'finances:treasury:graphs:fullHeight',
    financesMonthlyExpensesChartMode: 'finances:analytics:monthly-expenses:chartMode',
    financesYearlyComparisonsSelectedYears: 'finances:analytics:yearly-comparisons:selectedYears',
    financesYearlyComparisonsMonthRange: 'finances:analytics:yearly-comparisons:monthRange',
    financesYearlyComparisonsAverageMonthsByYear: 'finances:analytics:yearly-comparisons:averageMonthsByYear',
    financesYearlyComparisonsShowCategoryInfo: 'finances:analytics:yearly-comparisons:showCategoryInfo',
    financesYearlyComparisonsCategoryTotalsOnly: 'finances:analytics:yearly-comparisons:categoryTotalsOnly',
    financesYearlyComparisonsHideMonthColumns: 'finances:analytics:yearly-comparisons:hideMonthColumns',
    // Keep the original storage key so monthly reports pick up the saved yearly preference.
    financesReportsHideDecimals: 'finances:analytics:yearly-comparisons:hideDecimals',
    financesExpectedBalanceMonthsPeriod: 'finances:analytics:expected-balance:monthsPeriod',
    financesYearlyBudgetCardSort: 'finances:yearly-budget:cardSort',
    financesMonthlyReportCollapseBase: 'finances:reports:monthly:collapseBase',
    financesMonthlyReportShowExplainer: 'finances:reports:monthly:showExplainer',
    financesMonthlyReportShowBuckets: 'finances:reports:monthly:showBuckets',
    financesTransactionsShowSummary: 'finances:transactions:showSummary',
    financesTransactionsShowMobileDecimals: 'finances:transactions:showMobileDecimals',

    targetsHomePeriodFilter: 'targets:home:periodFilter',
    targetsReportsLastMonthLookback: 'targets:reports:last-month:lookback',
} as const;

export type PrefKey = (typeof PREF_KEYS)[keyof typeof PREF_KEYS];

/** Team-scoped participant filter keys (value varies by active team). */
export function teamParticipantFilterKey(baseKey: PrefKey, teamId: string): string {
    return `${baseKey}:${teamId}`;
}
