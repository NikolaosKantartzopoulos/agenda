package gr.rtlan.schedule.finances.converter;

import java.math.BigDecimal;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.converter.context.ExpectedBalanceContext;
import gr.rtlan.schedule.finances.dto.analysis.ExpectedBalanceResponse;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface ExpectedBalanceResponseConverter extends Converter<ExpectedBalanceContext, ExpectedBalanceResponse> {

    @Override
    default ExpectedBalanceResponse convert(@Nullable ExpectedBalanceContext source) {
        if (source == null) {
            return null;
        }

        BigDecimal available = source.getPerYearIncome().subtract(source.getPerYearExpenses());
        BigDecimal projectedOngoing = source.getProjectedOngoingExpenseRows().stream()
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal beforeOneOff = available.subtract(projectedOngoing);
        BigDecimal finalBalance = beforeOneOff.subtract(source.getOneOffExpenses());

        return new ExpectedBalanceResponse(
            source.getYear(),
            source.getMonthsPeriod(),
            source.getFromDate(),
            source.getToDate(),
            source.getPerYearIncome(),
            source.getPerYearExpenses(),
            available,
            projectedOngoing,
            beforeOneOff,
            source.getOneOffExpenses(),
            finalBalance
        );
    }
}
