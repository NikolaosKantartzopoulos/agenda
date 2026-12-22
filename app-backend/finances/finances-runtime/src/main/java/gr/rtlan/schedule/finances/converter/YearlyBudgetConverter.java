package gr.rtlan.schedule.finances.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.finances.converter.context.CreateYearlyBudgetContext;
import gr.rtlan.schedule.finances.domain.YearlyBudget;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface YearlyBudgetConverter extends Converter<CreateYearlyBudgetContext, YearlyBudget> {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override

    YearlyBudget convert(@Nullable CreateYearlyBudgetContext source);
}
