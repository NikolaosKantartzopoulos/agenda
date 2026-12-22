package gr.rtlan.schedule.auth.converter.context;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateTeamContext {

    private final AgendaApplicationUser creator;
    private final AgendaApplicationTeam team;
}
