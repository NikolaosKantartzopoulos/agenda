package gr.rtlan.schedule.finances.service;

import static gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest.Policy;
import static gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportSupport.RM;
import static gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportSupport.SCALE;
import static gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportSupport.keyOf;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgetRow;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgets;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportKey;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportTx;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportType;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MonthlyReportBucketServiceImpl implements MonthlyReportBucketService {

    private enum ActualFilterMode {
        GROUP_BY_MONTH,
        SUM_OVER
    }

    @Override
    public Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> build(
        MonthlyReportBuildRequest req,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets
    ) {
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets = initEmpty(window);

        applyOngoing(buckets, window, actuals, budgets);
        applyPerYearIncome(buckets, window, actuals, budgets, req.income().perYearPolicy());
        applyOneOffIncome(buckets, window, actuals, budgets, req.income().oneOffPolicy());
        applyPerYearExpenses(buckets, window, actuals, budgets, req.expenses().perYearPolicy());
        applyOneOffExpenses(buckets, window, actuals, budgets, req.expenses().oneOffPolicy());

        return buckets;
    }

    private void applyPerYearExpenses(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets,
        Policy policy
    ) {
        switch (policy) {
            case BUDGET_ONLY -> perYearBudgetOnly(buckets, window, budgets, MonthlyReportType.EXPENSE);
            case OCCURRENCE_MONTH -> perYearOccurrenceMonth(buckets, window, actuals, budgets, MonthlyReportType.EXPENSE, false);
            case EVENLY_DISTRIBUTE_12M -> perYearEvenOverWindow(buckets, window, actuals, budgets, MonthlyReportType.EXPENSE);
            default -> {}
        }
    }

    private void applyOneOffExpenses(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets,
        Policy policy
    ) {
        switch (policy) {
            case BUDGET_ONLY -> oneOffBudgetOnly(buckets, window, budgets, MonthlyReportType.EXPENSE);
            case OCCURRENCE_MONTH -> oneOffOccurrenceMonth(buckets, window, actuals, budgets, MonthlyReportType.EXPENSE);
            case EVENLY_DISTRIBUTE_12M -> oneOffEvenOverWindow(buckets, window, actuals, budgets, MonthlyReportType.EXPENSE);
            default -> {}
        }
    }

    private void applyPerYearIncome(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets,
        Policy policy
    ) {
        switch (policy) {
            case BUDGET_ONLY -> perYearBudgetOnly(buckets, window, budgets, MonthlyReportType.INCOME);
            case OCCURRENCE_MONTH -> perYearOccurrenceMonth(buckets, window, actuals, budgets, MonthlyReportType.INCOME, false);
            case EVENLY_DISTRIBUTE_12M -> perYearEvenOverWindow(buckets, window, actuals, budgets, MonthlyReportType.INCOME);
            default -> {}
        }
    }

    private void applyOneOffIncome(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets,
        Policy policy
    ) {
        switch (policy) {
            case BUDGET_ONLY -> oneOffBudgetOnly(buckets, window, budgets, MonthlyReportType.INCOME);
            case OCCURRENCE_MONTH -> oneOffOccurrenceMonth(buckets, window, actuals, budgets, MonthlyReportType.INCOME);
            case EVENLY_DISTRIBUTE_12M -> oneOffEvenOverWindow(buckets, window, actuals, budgets, MonthlyReportType.INCOME);
            default -> {}
        }
    }

    private void applyOngoing(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets
    ) {
        if (actuals == null || actuals.isEmpty()) {
            return;
        }
        Set<MonthlyReportKey> ongoing = budgets.ongoingKeys();
        if (ongoing.isEmpty()) {
            return;
        }

        Set<YearMonth> windowMonths = new HashSet<>(window);
        actuals.stream()
            .filter(tx -> tx.freq == null || tx.freq == TransactionFrequency.ONGOING)
            .filter(tx -> ongoing.contains(keyOf(tx.category, tx.subcategory)))
            .filter(tx -> windowMonths.contains(tx.ym))
            .forEach(tx -> add(buckets, tx.ym, keyOf(tx.category, tx.subcategory), tx.amount.abs()));
    }

    private void perYearBudgetOnly(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        MonthlyReportBudgets budgets,
        MonthlyReportType type
    ) {
        window.forEach(yearMonth -> applyPerYearBudgetRows(buckets, yearMonth, budgets, type));
    }

    private void perYearOccurrenceMonth(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets,
        MonthlyReportType type,
        boolean useBudgetFallback
    ) {
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> byMonth = groupActualsByMonthKey(
            actuals, type, true, Set.of(TransactionFrequency.PER_YEAR), budgets.perYearKeys());
        window.forEach(yearMonth -> {
            Map<MonthlyReportKey, BigDecimal> monthTotals = byMonth.getOrDefault(yearMonth, Map.of());
            if (!monthTotals.isEmpty()) {
                monthTotals.forEach((k, v) -> add(buckets, yearMonth, k, v));
            } else if (useBudgetFallback) {
                applyPerYearBudgetRows(buckets, yearMonth, budgets, type);
            }
        });
    }

    private void perYearEvenOverWindow(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets,
        MonthlyReportType type
    ) {
        if (window.isEmpty()) {
            return;
        }
        Map<MonthlyReportKey, BigDecimal> totals = sumActualsOver(
            window, actuals, type, true, Set.of(TransactionFrequency.PER_YEAR), budgets.perYearKeys());
        BigDecimal monthCount = BigDecimal.valueOf(window.size());
        totals.forEach((k, v) -> {
            BigDecimal perMonth = v.divide(monthCount, SCALE, RM);
            window.forEach(yearMonth -> add(buckets, yearMonth, k, perMonth));
        });
    }

    private void oneOffBudgetOnly(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        MonthlyReportBudgets budgets,
        MonthlyReportType type
    ) {
        window.stream()
            .flatMap(yearMonth -> budgets.oneOffRows(type, yearMonth.getYear()).stream()
                .map(budgetRow -> Map.entry(yearMonth, budgetRow)))
            .forEach(entry -> oneOffBudgetAmount(entry.getValue(), entry.getKey())
                .ifPresent(amount -> add(
                    buckets,
                    entry.getKey(),
                    new MonthlyReportKey(entry.getValue().category(), entry.getValue().subcategory()),
                    amount
                )));
    }

    private void oneOffOccurrenceMonth(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets,
        MonthlyReportType type
    ) {
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> byMonth = groupActualsByMonthKey(
            actuals, type, true, Set.of(TransactionFrequency.ONE_OFF), budgets.oneOffKeys());
        window.forEach(yearMonth ->
            byMonth.getOrDefault(yearMonth, Map.of()).forEach((k, v) -> add(buckets, yearMonth, k, v)));
    }

    private void oneOffEvenOverWindow(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets,
        MonthlyReportType type
    ) {
        if (window.isEmpty()) {
            return;
        }
        Map<MonthlyReportKey, BigDecimal> totals = sumActualsOver(
            window, actuals, type, true, Set.of(TransactionFrequency.ONE_OFF), budgets.oneOffKeys());
        BigDecimal monthCount = BigDecimal.valueOf(window.size());
        totals.forEach((k, v) -> {
            BigDecimal perMonth = v.divide(monthCount, SCALE, RM);
            window.forEach(yearMonth -> add(buckets, yearMonth, k, perMonth));
        });
    }

    private void applyPerYearBudgetRows(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        YearMonth yearMonth,
        MonthlyReportBudgets budgets,
        MonthlyReportType type
    ) {
        budgets.perYearRows(type, yearMonth.getYear()).forEach(budgetRow ->
            add(buckets, yearMonth, new MonthlyReportKey(budgetRow.category(), budgetRow.subcategory()),
                budgetRow.amount().divide(BigDecimal.valueOf(12), SCALE, RM)));
    }

    private static Optional<BigDecimal> oneOffBudgetAmount(MonthlyReportBudgetRow budgetRow, YearMonth yearMonth) {
        if (budgetRow.scheduledMonth() != null) {
            return YearMonth.parse(budgetRow.scheduledMonth()).equals(yearMonth)
                ? Optional.of(budgetRow.amount())
                : Optional.empty();
        }
        return Optional.of(budgetRow.amount().divide(BigDecimal.valueOf(12), SCALE, RM));
    }

    private void add(
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        YearMonth yearMonth,
        MonthlyReportKey key,
        BigDecimal amount
    ) {
        buckets.computeIfAbsent(yearMonth, ignored -> new HashMap<>()).merge(key, amount, BigDecimal::add);
    }

    private Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> initEmpty(List<YearMonth> window) {
        return window.stream()
            .collect(Collectors.toMap(
                Function.identity(),
                yearMonth -> new HashMap<MonthlyReportKey, BigDecimal>(),
                (left, right) -> left,
                LinkedHashMap::new
            ));
    }

    private Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> groupActualsByMonthKey(
        List<MonthlyReportTx> transactions,
        MonthlyReportType type,
        boolean abs,
        Set<TransactionFrequency> allowedFreqs,
        Set<MonthlyReportKey> allowedKeys
    ) {
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> grouped = new HashMap<>();
        transactions.stream()
            .filter(tx -> matchesActual(tx, type, allowedFreqs, allowedKeys, null, ActualFilterMode.GROUP_BY_MONTH))
            .forEach(tx -> {
                MonthlyReportKey reportKey = new MonthlyReportKey(tx.category, tx.subcategory);
                grouped.computeIfAbsent(tx.ym, ignored -> new HashMap<>())
                    .merge(reportKey, abs ? tx.amount.abs() : tx.amount, BigDecimal::add);
            });
        return grouped;
    }

    private Map<MonthlyReportKey, BigDecimal> sumActualsOver(
        List<YearMonth> months,
        List<MonthlyReportTx> transactions,
        MonthlyReportType type,
        boolean abs,
        Set<TransactionFrequency> allowedFreqs,
        Set<MonthlyReportKey> allowedKeys
    ) {
        Set<YearMonth> monthSet = new HashSet<>(months);
        Map<MonthlyReportKey, BigDecimal> totals = new HashMap<>();
        transactions.stream()
            .filter(tx -> matchesActual(tx, type, allowedFreqs, allowedKeys, monthSet, ActualFilterMode.SUM_OVER))
            .forEach(tx -> {
                MonthlyReportKey reportKey = new MonthlyReportKey(tx.category, tx.subcategory);
                totals.merge(reportKey, abs ? tx.amount.abs() : tx.amount, BigDecimal::add);
            });
        return totals;
    }

    private static boolean matchesActual(
        MonthlyReportTx transaction,
        MonthlyReportType type,
        Set<TransactionFrequency> allowedFreqs,
        Set<MonthlyReportKey> allowedKeys,
        Set<YearMonth> monthSet,
        ActualFilterMode mode
    ) {
        if (transaction.type != type) {
            return false;
        }
        if (monthSet != null && !monthSet.contains(transaction.ym)) {
            return false;
        }
        if (allowedFreqs != null && !allowedFreqs.isEmpty()) {
            if (transaction.freq != null) {
                if (!allowedFreqs.contains(transaction.freq)) {
                    return false;
                }
            } else if (mode == ActualFilterMode.GROUP_BY_MONTH) {
                if (!allowedKeys.contains(new MonthlyReportKey(transaction.category, transaction.subcategory))) {
                    return false;
                }
            } else {
                return false;
            }
        }
        MonthlyReportKey reportKey = new MonthlyReportKey(transaction.category, transaction.subcategory);
        return allowedKeys == null || allowedKeys.isEmpty() || allowedKeys.contains(reportKey);
    }
}
