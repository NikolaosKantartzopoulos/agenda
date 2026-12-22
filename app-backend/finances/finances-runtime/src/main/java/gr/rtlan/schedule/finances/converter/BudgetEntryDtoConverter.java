package gr.rtlan.schedule.finances.converter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.dto.BudgetEntryDto;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface BudgetEntryDtoConverter extends Converter<BudgetEntry, BudgetEntryDto> {

    @Mapping(target = "teamId", source = "team.teamId")
    @Mapping(target = "subcategoryId", source = "subcategory.id")
    @Mapping(target = "username", source = "user.username")
    @Override
    BudgetEntryDto convert(@Nullable BudgetEntry source);
}
