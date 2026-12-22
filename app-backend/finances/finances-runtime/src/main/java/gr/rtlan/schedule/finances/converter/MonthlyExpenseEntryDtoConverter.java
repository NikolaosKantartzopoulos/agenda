package gr.rtlan.schedule.finances.converter;

import java.math.BigDecimal;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.dto.montly.MonthlyExpenseEntryDto;
import gr.rtlan.schedule.finances.repo.proj.MonthlyExpenseRowRaw;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface MonthlyExpenseEntryDtoConverter extends Converter<MonthlyExpenseRowRaw, MonthlyExpenseEntryDto> {

    @Mapping(target = "category", source = "categoryName")
    @Mapping(target = "subcategory", source = "subcategoryName")
    @Override
    MonthlyExpenseEntryDto convert(@Nullable MonthlyExpenseRowRaw source);

    default BigDecimal map(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }
}
