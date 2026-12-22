package gr.rtlan.schedule.finances.converter;

import static gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportSupport.RM;
import static gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportSupport.SCALE;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.converter.context.MonthlyReportAssemblyContext;
import gr.rtlan.schedule.finances.converter.context.MonthlyReportExpenseEntryContext;
import gr.rtlan.schedule.finances.dto.reports.MonthlyExpenseEntryDto;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportDto;
import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgetRow;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgets;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportKey;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportTx;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportType;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface MonthlyReportDtoConverter extends Converter<MonthlyReportAssemblyContext, MonthlyReportDto> {

    private static BigDecimal computeMonthlyIncomeGuide(
        List<YearMonth> window,
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        Map<String, EconomicTransactionType> categoryTypes
    ) {
        if (window.isEmpty()) {
            return null;
        }

        BigDecimal totalIncome = window.stream()
            .flatMap(yearMonth -> buckets.getOrDefault(yearMonth, Map.of()).entrySet().stream())
            .filter(entry -> categoryTypes.getOrDefault(entry.getKey().category(), EconomicTransactionType.EXPENSE)
                == EconomicTransactionType.INCOME)
            .map(Map.Entry::getValue)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return totalIncome.signum() == 0
            ? null
            : totalIncome.divide(BigDecimal.valueOf(window.size()), SCALE, RM);
    }

    private static Map<String, EconomicTransactionType> buildCategoryTypeMap(
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets,
        Set<Integer> years
    ) {
        Map<String, EconomicTransactionType> categoryTypes = new HashMap<>();

        actuals.forEach(actual ->
            registerCategory(categoryTypes, actual.category, toEconomicType(actual.type)));
        years.forEach(year -> {
            registerBudgetCategories(categoryTypes, budgets, MonthlyReportType.INCOME, EconomicTransactionType.INCOME, year);
            registerBudgetCategories(categoryTypes, budgets, MonthlyReportType.EXPENSE, EconomicTransactionType.EXPENSE, year);
        });
        return categoryTypes;
    }

    private static void registerBudgetCategories(
        Map<String, EconomicTransactionType> categoryTypes,
        MonthlyReportBudgets budgets,
        MonthlyReportType reportType,
        EconomicTransactionType economicType,
        int year
    ) {
        Stream.of(
            budgets.perYearRows(reportType, year),
            budgets.ongoingRows(reportType, year),
            budgets.oneOffRows(reportType, year)
        )
            .flatMap(List::stream)
            .forEach(row -> registerCategory(categoryTypes, row.category(), economicType));
    }

    private static void registerCategory(
        Map<String, EconomicTransactionType> categoryTypes, String category, EconomicTransactionType economicType
    ) {
        categoryTypes.putIfAbsent(category, economicType);
    }

    private static EconomicTransactionType toEconomicType(MonthlyReportType type) {
        return type == MonthlyReportType.INCOME ? EconomicTransactionType.INCOME : EconomicTransactionType.EXPENSE;
    }

    private static BigDecimal computeBaseForWindow(List<YearMonth> window, MonthlyReportBudgets budgets) {
        return window.stream()
            .map(yearMonth -> {
                int year = yearMonth.getYear();
                return sumPerYearExpenseMonthly(budgets.perYearRows(MonthlyReportType.EXPENSE, year))
                    .add(sumOneOffExpenseForMonth(budgets.oneOffRows(MonthlyReportType.EXPENSE, year), yearMonth));
            })
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .setScale(SCALE, RM);
    }

    private static BigDecimal sumPerYearExpenseMonthly(List<MonthlyReportBudgetRow> rows) {
        return rows.stream()
            .map(row -> row.amount().divide(BigDecimal.valueOf(12), SCALE, RM))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private static BigDecimal sumOneOffExpenseForMonth(List<MonthlyReportBudgetRow> rows, YearMonth yearMonth) {
        return rows.stream()
            .map(row -> oneOffExpenseContribution(row, yearMonth))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private static BigDecimal oneOffExpenseContribution(MonthlyReportBudgetRow row, YearMonth yearMonth) {
        if (row.scheduledMonth() != null) {
            return YearMonth.parse(row.scheduledMonth()).equals(yearMonth) ? row.amount() : BigDecimal.ZERO;
        }
        return row.amount().divide(BigDecimal.valueOf(12), SCALE, RM);
    }

    @Override
    default MonthlyReportDto convert(@Nullable MonthlyReportAssemblyContext source) {
        if (source == null) {
            return null;
        }

        List<YearMonth> window = source.getWindow();
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets = source.getBuckets();
        MonthlyReportBudgets budgets = source.getBudgets();

        BigDecimal totalBase = computeBaseForWindow(window, budgets);
        BigDecimal avgBasePerMonth = window.isEmpty()
            ? BigDecimal.ZERO
            : totalBase.divide(BigDecimal.valueOf(window.size()), SCALE, RM);

        Map<String, EconomicTransactionType> categoryTypes = buildCategoryTypeMap(
            source.getActuals(), budgets, source.getYears());
        BigDecimal monthlyIncomePerMonth = computeMonthlyIncomeGuide(window, buckets, categoryTypes);
        List<MonthlyExpenseEntryDto> rows = flatten(window, buckets, categoryTypes);

        return new MonthlyReportDto(
            rows,
            totalBase,
            avgBasePerMonth,
            monthlyIncomePerMonth,
            source.getRequest().range().startMonth(),
            source.getRequest().range().endMonth(),
            window.size()
        );
    }

    private List<MonthlyExpenseEntryDto> flatten(
        List<YearMonth> window,
        Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets,
        Map<String, EconomicTransactionType> categoryTypes
    ) {
        List<MonthlyExpenseEntryDto> rows = window.stream()
            .flatMap(yearMonth -> buckets.getOrDefault(yearMonth, Map.of()).entrySet().stream()
                .map(entry -> MonthlyReportExpenseEntryDtoConverter.fromContext(
                    new MonthlyReportExpenseEntryContext(
                        yearMonth,
                        entry.getKey(),
                        entry.getValue(),
                        categoryTypes.getOrDefault(entry.getKey().category(), EconomicTransactionType.EXPENSE)
                    )
                )))
            .collect(Collectors.toCollection(ArrayList::new));

        rows.sort(Comparator
            .comparingInt(MonthlyExpenseEntryDto::year)
            .thenComparingInt(MonthlyExpenseEntryDto::monthNumber)
            .thenComparing(MonthlyExpenseEntryDto::category)
            .thenComparing(MonthlyExpenseEntryDto::subcategory));
        return rows;
    }
}
