package gr.rtlan.schedule.health.converter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.health.domain.HealthMacroRange;
import gr.rtlan.schedule.health.dto.MacroRangeUpsertItem;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface HealthMacroRangeConverter extends Converter<MacroRangeUpsertItem, HealthMacroRange> {

    @Mapping(target = "id", ignore = true)
    @Override
    HealthMacroRange convert(@Nullable MacroRangeUpsertItem source);
}
