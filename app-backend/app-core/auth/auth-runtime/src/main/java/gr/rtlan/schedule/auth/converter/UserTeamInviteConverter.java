package gr.rtlan.schedule.auth.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.auth.converter.context.InviteUserContext;
import gr.rtlan.schedule.auth.domain.UserTeam;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface UserTeamInviteConverter extends Converter<InviteUserContext, UserTeam> {

    @Mapping(target = "user", source = "target")
    @Mapping(target = "id.username", source = "target.username")
    @Mapping(target = "id.teamId", source = "team.teamId")
    @Mapping(target = "status", constant = "INVITED")
    @Mapping(target = "respondedAt", ignore = true)
    @Override

    UserTeam convert(@Nullable InviteUserContext source);
}
