package gr.rtlan.schedule.finances.converter;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.converter.context.MonthlyExpensesResponseContext;
import gr.rtlan.schedule.finances.dto.montly.MonthlyExpenseEntryDto;
import gr.rtlan.schedule.finances.dto.montly.MonthlyExpensesResponseDto;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface MonthlyExpensesResponseDtoConverter extends Converter<MonthlyExpensesResponseContext, MonthlyExpensesResponseDto> {

    @Override
    default MonthlyExpensesResponseDto convert(@Nullable MonthlyExpensesResponseContext source) {
        if (source == null) {
            return null;
        }

        String baseCategory = "Base expenses";
        String baseSource = "Budget";
        BigDecimal zero = BigDecimal.ZERO;
        List<MonthlyExpenseEntryDto> rows = new ArrayList<>(source.getActualExpenses());

        YearMonth ym = YearMonth.from(source.getWindowStart());
        YearMonth endYm = YearMonth.from(source.getWindowEnd());
        while (!ym.isAfter(endYm)) {
            int year = ym.getYear();
            BigDecimal baseYearSum = source.getBaseTotalsByYear().getOrDefault(year, zero);
            if (baseYearSum.signum() > 0) {
                BigDecimal perMonth = baseYearSum.divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);
                rows.add(new MonthlyExpenseEntryDto(
                    ym.getMonthValue(),
                    ym.getMonth().name(),
                    baseCategory,
                    baseSource,
                    perMonth
                ));
            }
            ym = ym.plusMonths(1);
        }

        int currentYear = LocalDate.now(source.getZone()).getYear();
        BigDecimal totalBaseExpensesPerYear = source.getBaseTotalsByYear().getOrDefault(currentYear, zero);
        BigDecimal averageTotalBaseExpensesPerMonth = totalBaseExpensesPerYear
            .divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);

        rows.sort(Comparator
            .comparing(MonthlyExpenseEntryDto::monthNumber)
            .thenComparing(MonthlyExpenseEntryDto::category)
            .thenComparing(MonthlyExpenseEntryDto::subcategory));

        return new MonthlyExpensesResponseDto(rows, totalBaseExpensesPerYear, averageTotalBaseExpensesPerMonth);
    }
}
