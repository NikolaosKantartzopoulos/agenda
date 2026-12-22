package gr.rtlan.schedule.finances.converter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.converter.context.CreateBudgetEntryContext;
import gr.rtlan.schedule.finances.domain.BudgetEntry;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface BudgetEntryConverter extends Converter<CreateBudgetEntryContext, BudgetEntry> {

    @Mapping(target = "id", expression = "java(java.util.UUID.randomUUID())")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override
    BudgetEntry convert(@Nullable CreateBudgetEntryContext source);
}
