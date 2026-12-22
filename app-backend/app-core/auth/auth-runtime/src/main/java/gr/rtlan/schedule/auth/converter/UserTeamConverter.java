package gr.rtlan.schedule.auth.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.auth.converter.context.CreateTeamContext;
import gr.rtlan.schedule.auth.domain.UserTeam;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface UserTeamConverter extends Converter<CreateTeamContext, UserTeam> {

    @Mapping(target = "user", source = "creator")
    @Mapping(target = "id.username", source = "creator.username")
    @Mapping(target = "id.teamId", source = "team.teamId")
    @Mapping(target = "role", constant = "TEAM_ROLE_ADMIN")
    @Mapping(target = "status", constant = "ACTIVE")
    @Override

    UserTeam convert(@Nullable CreateTeamContext source);
}
