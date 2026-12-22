package gr.rtlan.schedule.health.converter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.health.domain.HealthUserTarget;
import gr.rtlan.schedule.health.dto.HrZoneBpmLimitsDto;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface HrZoneBpmLimitsDtoConverter extends Converter<HealthUserTarget, HrZoneBpmLimitsDto> {

    @Mapping(source = "hrZ1MaxBpm", target = "z1MaxBpm")
    @Mapping(source = "hrZ2MaxBpm", target = "z2MaxBpm")
    @Mapping(source = "hrZ3MaxBpm", target = "z3MaxBpm")
    @Mapping(source = "hrZ4MaxBpm", target = "z4MaxBpm")
    @Mapping(source = "hrZ5MaxBpm", target = "z5MaxBpm")
    @Override
    HrZoneBpmLimitsDto convert(@Nullable HealthUserTarget source);
}
