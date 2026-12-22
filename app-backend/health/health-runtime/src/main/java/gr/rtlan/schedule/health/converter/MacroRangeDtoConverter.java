package gr.rtlan.schedule.health.converter;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.health.domain.HealthMacroRange;
import gr.rtlan.schedule.health.dto.MacroRangeDto;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface MacroRangeDtoConverter extends Converter<HealthMacroRange, MacroRangeDto> {

    @Override
    MacroRangeDto convert(@Nullable HealthMacroRange source);
}
