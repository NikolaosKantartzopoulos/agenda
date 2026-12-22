package gr.rtlan.schedule.finances.converter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.finances.domain.FinancialCategory;
import gr.rtlan.schedule.finances.dto.CategoryDto;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CategoryDtoConverter extends Converter<FinancialCategory, CategoryDto> {

    @Mapping(target = "teamId", source = "team.teamId")
    @Override
    CategoryDto convert(@Nullable FinancialCategory source);
}
