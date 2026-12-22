package gr.rtlan.schedule.auth.converter.context;

import java.util.List;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.dto.users.TeamMemberDto;
import gr.rtlan.schedule.common.enums.TeamRole;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CurrentTeamContext {

    private final AgendaApplicationTeam team;
    private final TeamRole currentRole;
    private final List<TeamMemberDto> members;
}
