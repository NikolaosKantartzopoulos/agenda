package gr.rtlan.schedule.finances.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.finances.converter.context.CreateYearlyBudgetLineContext;
import gr.rtlan.schedule.finances.domain.YearlyBudgetLine;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface YearlyBudgetLineConverter extends Converter<CreateYearlyBudgetLineContext, YearlyBudgetLine> {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override

    YearlyBudgetLine convert(@Nullable CreateYearlyBudgetLineContext source);
}
