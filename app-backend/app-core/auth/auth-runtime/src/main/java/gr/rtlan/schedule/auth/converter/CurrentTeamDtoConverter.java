package gr.rtlan.schedule.auth.converter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.auth.converter.context.CurrentTeamContext;
import gr.rtlan.schedule.auth.dto.users.CurrentTeamDto;

@Mapper
public interface CurrentTeamDtoConverter extends Converter<CurrentTeamContext, CurrentTeamDto> {

    @Override
    @Mapping(target = "teamId", source = "team.teamId")
    @Mapping(target = "teamName", source = "team.teamName")
    @Mapping(target = "currentUserRole", source = "currentRole")
    @Mapping(target = "teamMembers", source = "members")
    CurrentTeamDto convert(@Nullable CurrentTeamContext source);
}
