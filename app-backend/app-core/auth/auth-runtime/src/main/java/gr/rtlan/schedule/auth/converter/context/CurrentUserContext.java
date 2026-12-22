package gr.rtlan.schedule.auth.converter.context;

import java.util.List;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CurrentUserContext {

    private final AgendaApplicationUser user;
    private final List<TeamPublicInfoDto> teams;
}
