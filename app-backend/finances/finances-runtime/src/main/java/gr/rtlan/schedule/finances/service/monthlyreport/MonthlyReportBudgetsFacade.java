package gr.rtlan.schedule.finances.service.monthlyreport;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class MonthlyReportBudgetsFacade extends MonthlyReportBudgets {

    private final Map<Integer, List<MonthlyReportBudgetRow>> perYearIncome = new HashMap<>();
    private final Map<Integer, List<MonthlyReportBudgetRow>> perYearExpense = new HashMap<>();
    private final Map<Integer, List<MonthlyReportBudgetRow>> ongoingIncome = new HashMap<>();
    private final Map<Integer, List<MonthlyReportBudgetRow>> ongoingExpense = new HashMap<>();
    private final Map<Integer, List<MonthlyReportBudgetRow>> oneOffIncome = new HashMap<>();
    private final Map<Integer, List<MonthlyReportBudgetRow>> oneOffExpense = new HashMap<>();
    private final Set<MonthlyReportKey> ongoingKeys = new HashSet<>();
    private final Set<MonthlyReportKey> perYearKeys = new HashSet<>();
    private final Set<MonthlyReportKey> oneOffKeys = new HashSet<>();

    public MonthlyReportBudgetsFacade(
        List<MonthlyReportBudgetRow> perYearIncomeRows,
        List<MonthlyReportBudgetRow> perYearExpenseRows,
        List<MonthlyReportBudgetRow> ongoingIncomeRows,
        List<MonthlyReportBudgetRow> ongoingExpenseRows,
        List<MonthlyReportBudgetRow> oneOffIncomeRows,
        List<MonthlyReportBudgetRow> oneOffExpenseRows
    ) {
        perYearIncomeRows.forEach(r -> {
            perYearIncome.computeIfAbsent(r.year(), y -> new ArrayList<>()).add(r);
            perYearKeys.add(keyOf(r.category(), r.subcategory()));
        });
        perYearExpenseRows.forEach(r -> {
            perYearExpense.computeIfAbsent(r.year(), y -> new ArrayList<>()).add(r);
            perYearKeys.add(keyOf(r.category(), r.subcategory()));
        });
        ongoingIncomeRows.forEach(r -> {
            ongoingIncome.computeIfAbsent(r.year(), y -> new ArrayList<>()).add(r);
            ongoingKeys.add(keyOf(r.category(), r.subcategory()));
        });
        ongoingExpenseRows.forEach(r -> {
            ongoingExpense.computeIfAbsent(r.year(), y -> new ArrayList<>()).add(r);
            ongoingKeys.add(keyOf(r.category(), r.subcategory()));
        });
        oneOffIncomeRows.forEach(r -> {
            oneOffIncome.computeIfAbsent(r.year(), y -> new ArrayList<>()).add(r);
            oneOffKeys.add(keyOf(r.category(), r.subcategory()));
        });
        oneOffExpenseRows.forEach(r -> {
            oneOffExpense.computeIfAbsent(r.year(), y -> new ArrayList<>()).add(r);
            oneOffKeys.add(keyOf(r.category(), r.subcategory()));
        });
    }

    @Override
    public List<MonthlyReportBudgetRow> perYearRows(MonthlyReportType type, int year) {
        return type == MonthlyReportType.INCOME
            ? perYearIncome.getOrDefault(year, List.of())
            : perYearExpense.getOrDefault(year, List.of());
    }

    @Override
    public List<MonthlyReportBudgetRow> ongoingRows(MonthlyReportType type, int year) {
        return type == MonthlyReportType.INCOME
            ? ongoingIncome.getOrDefault(year, List.of())
            : ongoingExpense.getOrDefault(year, List.of());
    }

    @Override
    public List<MonthlyReportBudgetRow> oneOffRows(MonthlyReportType type, int year) {
        return type == MonthlyReportType.INCOME
            ? oneOffIncome.getOrDefault(year, List.of())
            : oneOffExpense.getOrDefault(year, List.of());
    }

    @Override
    public BigDecimal totalPerYearIncome(int year) {
        return perYearIncome.getOrDefault(year, List.of()).stream()
            .map(MonthlyReportBudgetRow::amount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Override
    public Set<MonthlyReportKey> ongoingKeys() {
        return ongoingKeys;
    }

    @Override
    public Set<MonthlyReportKey> perYearKeys() {
        return perYearKeys;
    }

    @Override
    public Set<MonthlyReportKey> oneOffKeys() {
        return oneOffKeys;
    }

    static MonthlyReportKey keyOf(String category, String subcategory) {
        return new MonthlyReportKey(category, subcategory);
    }
}
