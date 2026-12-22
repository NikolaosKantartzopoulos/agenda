package gr.rtlan.schedule.health.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.health.converter.context.CreateHealthUserTargetContext;
import gr.rtlan.schedule.health.domain.HealthUserTarget;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface HealthUserTargetConverter extends Converter<CreateHealthUserTargetContext, HealthUserTarget> {

    @Override


    HealthUserTarget convert(@Nullable CreateHealthUserTargetContext source);
}
