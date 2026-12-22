package gr.rtlan.schedule.finances.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;

import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.domain.FinancialTransaction;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import gr.rtlan.schedule.finances.repo.FinancialTransactionRepository;
import gr.rtlan.schedule.finances.repo.YearlyBudgetLineRepository;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgetRow;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgets;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgetsFacade;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportTx;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportType;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MonthlyReportQueryServiceImpl implements MonthlyReportQueryService {

    private final FinancialTransactionRepository txRepo;
    private final YearlyBudgetLineRepository ybLineRepo;
    private final BudgetEntryRepository budgetEntryRepo;

    @Override
    public void ensureBudgetsForSelectedYears(UUID teamId, Set<Integer> years, MonthlyReportBuildRequest req) {
        var policy = MonthlyReportBuildRequest.Policy.BUDGET_ONLY;
        boolean requiresBudgets = req.income().perYearPolicy() == policy
            || req.expenses().perYearPolicy() == policy
            || req.income().oneOffPolicy() == policy
            || req.expenses().oneOffPolicy() == policy;
        if (!requiresBudgets) {
            return;
        }
        var yearsPresent = ybLineRepo.findFiscalYearsWithLines(teamId, years);
        var missing = new LinkedHashSet<>(years);
        missing.removeAll(yearsPresent);
        if (!missing.isEmpty()) {
            throw FinancesException.of(FinancesApplicationError.REPORT_BUDGET_MISSING_FOR_YEARS, "No yearly budget found for " + missing)
                .withMeta(Map.of("yearsMissing", missing));
        }
    }

    @Override
    public List<MonthlyReportTx> loadActuals(UUID teamId, List<YearMonth> window, ZoneId zone) {
        Instant start = window.get(0).atDay(1).atStartOfDay(zone).toInstant();
        YearMonth last = window.get(window.size() - 1);
        Instant end = last.atEndOfMonth().atTime(LocalTime.MAX).atZone(zone).toInstant();

        List<FinancialTransaction> txs = txRepo.findByTeamAndDateBetweenFetchAll(teamId, start, end);

        return txs.stream().map(ft -> {
            var ym = YearMonth.from(ft.getTransactionDate().atZone(zone));
            var cat = ft.getSubcategory().getCategory().getDisplayName();
            var sub = ft.getSubcategory().getDisplayName();
            var typ = (ft.getType() == EconomicTransactionType.INCOME)
                ? MonthlyReportType.INCOME
                : MonthlyReportType.EXPENSE;

            MonthlyReportTx reportTx = new MonthlyReportTx();
            reportTx.ym = ym;
            reportTx.type = typ;
            reportTx.category = cat;
            reportTx.subcategory = sub;
            reportTx.amount = ft.getAmount();
            reportTx.freq = (ft.getBudgetEntry() != null) ? ft.getBudgetEntry().getFrequency() : null;
            return reportTx;
        }).toList();
    }

    @Override
    public MonthlyReportBudgets loadBudgets(UUID teamId, Set<Integer> years) {
        var lines = ybLineRepo.findAllForTeamAndYearsFetchAll(teamId, years);

        var perYearIncomeRows = new ArrayList<MonthlyReportBudgetRow>();
        var perYearExpenseRows = new ArrayList<MonthlyReportBudgetRow>();
        var ongoingIncomeRows = new ArrayList<MonthlyReportBudgetRow>();
        var ongoingExpenseRows = new ArrayList<MonthlyReportBudgetRow>();
        var oneOffIncomeRows = new ArrayList<MonthlyReportBudgetRow>();
        var oneOffExpenseRows = new ArrayList<MonthlyReportBudgetRow>();

        lines.forEach(ybl -> {
            BigDecimal amount = ybl.getAmountPlanned();
            if (amount == null || amount.signum() == 0) {
                amount = ybl.getBudgetEntry().getExpectedAnnualAmount();
            }
            addBudgetRow(
                ybl.getBudgetEntry(),
                ybl.getYearlyBudget().getFiscalYear(),
                amount,
                perYearIncomeRows,
                perYearExpenseRows,
                ongoingIncomeRows,
                ongoingExpenseRows,
                oneOffIncomeRows,
                oneOffExpenseRows
            );
        });

        var coveredByYearAndEntry = new HashMap<Integer, Set<UUID>>();
        lines.forEach(ybl -> coveredByYearAndEntry
            .computeIfAbsent(ybl.getYearlyBudget().getFiscalYear(), year -> new HashSet<>())
            .add(ybl.getBudgetEntry().getId()));

        List<BudgetEntry> liveEntries = budgetEntryRepo.findContextBundleByTeamId(teamId);
        for (int year : years) {
            Set<UUID> covered = coveredByYearAndEntry.getOrDefault(year, Set.of());
            for (BudgetEntry be : liveEntries) {
                if (covered.contains(be.getId())) {
                    continue;
                }
                addBudgetRow(
                    be,
                    year,
                    be.getExpectedAnnualAmount(),
                    perYearIncomeRows,
                    perYearExpenseRows,
                    ongoingIncomeRows,
                    ongoingExpenseRows,
                    oneOffIncomeRows,
                    oneOffExpenseRows
                );
            }
        }

        return new MonthlyReportBudgetsFacade(
            perYearIncomeRows,
            perYearExpenseRows,
            ongoingIncomeRows,
            ongoingExpenseRows,
            oneOffIncomeRows,
            oneOffExpenseRows
        );
    }

    private static void addBudgetRow(
        BudgetEntry be,
        int year,
        BigDecimal amount,
        List<MonthlyReportBudgetRow> perYearIncomeRows,
        List<MonthlyReportBudgetRow> perYearExpenseRows,
        List<MonthlyReportBudgetRow> ongoingIncomeRows,
        List<MonthlyReportBudgetRow> ongoingExpenseRows,
        List<MonthlyReportBudgetRow> oneOffIncomeRows,
        List<MonthlyReportBudgetRow> oneOffExpenseRows
    ) {
        var sc = be.getSubcategory();
        var cat = sc.getCategory();
        var baseType = (cat.getTransactionType() == EconomicTransactionType.INCOME)
            ? MonthlyReportType.INCOME
            : MonthlyReportType.EXPENSE;

        var row = new MonthlyReportBudgetRow(
            year,
            cat.getDisplayName(),
            sc.getDisplayName(),
            amount,
            null
        );

        switch (be.getFrequency()) {
            case PER_YEAR -> {
                if (baseType == MonthlyReportType.INCOME) {
                    perYearIncomeRows.add(row);
                } else {
                    perYearExpenseRows.add(row);
                }
            }
            case ONGOING -> {
                if (baseType == MonthlyReportType.INCOME) {
                    ongoingIncomeRows.add(row);
                } else {
                    ongoingExpenseRows.add(row);
                }
            }
            case ONE_OFF -> {
                if (baseType == MonthlyReportType.INCOME) {
                    oneOffIncomeRows.add(row);
                } else {
                    oneOffExpenseRows.add(row);
                }
            }
            default -> throw new IllegalStateException("Unexpected frequency: " + be.getFrequency());
        }
    }
}
