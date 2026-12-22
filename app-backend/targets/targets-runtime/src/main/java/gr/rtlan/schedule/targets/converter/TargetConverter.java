package gr.rtlan.schedule.targets.converter;

import java.util.List;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.targets.converter.context.CreateTargetContext;
import gr.rtlan.schedule.targets.domain.Target;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TargetConverter extends Converter<CreateTargetContext, Target> {

    @Mapping(target = "id", expression = "java(java.util.UUID.randomUUID())")
    @Mapping(target = "successDatesJson", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "failedAt", ignore = true)
    @Override

    Target convert(@Nullable CreateTargetContext source);

    @AfterMapping
    default void initSuccessDates(@MappingTarget Target target) {
        target.setSuccessDates(List.of());
    }
}
