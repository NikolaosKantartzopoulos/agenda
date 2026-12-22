package gr.rtlan.schedule.auth.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface AgendaApplicationTeamConverter extends Converter<String, AgendaApplicationTeam> {

    @Mapping(target = "teamId", expression = "java(java.util.UUID.randomUUID())")
    @Override

    AgendaApplicationTeam convert(@Nullable String teamName);
}
