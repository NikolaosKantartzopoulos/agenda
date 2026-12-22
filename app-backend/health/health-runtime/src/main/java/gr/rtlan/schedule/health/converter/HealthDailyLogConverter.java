package gr.rtlan.schedule.health.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.health.converter.context.CreateHealthDailyLogContext;
import gr.rtlan.schedule.health.domain.HealthDailyLog;
import gr.rtlan.schedule.health.mapper.HealthDailyLogMapper;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface HealthDailyLogConverter extends Converter<CreateHealthDailyLogContext, HealthDailyLog> {

    @Mapping(target = "id.teamId", source = "teamId")
    @Mapping(target = "id.username", source = "username")
    @Mapping(target = "id.logDate", source = "request.logDate")
    @Override

    HealthDailyLog convert(@Nullable CreateHealthDailyLogContext source);

    @AfterMapping
    default void applyRequest(CreateHealthDailyLogContext source, @MappingTarget HealthDailyLog target) {
        HealthDailyLogMapper.applyAll(target, source.getRequest());
    }
}
