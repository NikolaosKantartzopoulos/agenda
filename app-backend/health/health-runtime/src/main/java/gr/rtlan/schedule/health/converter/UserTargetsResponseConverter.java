package gr.rtlan.schedule.health.converter;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.health.domain.HealthUserTarget;
import gr.rtlan.schedule.health.dto.UserTargetsResponse;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = HrZoneBpmLimitsDtoConverter.class)
public interface UserTargetsResponseConverter extends Converter<HealthUserTarget, UserTargetsResponse> {

    @Override
    UserTargetsResponse convert(@Nullable HealthUserTarget source);
}
