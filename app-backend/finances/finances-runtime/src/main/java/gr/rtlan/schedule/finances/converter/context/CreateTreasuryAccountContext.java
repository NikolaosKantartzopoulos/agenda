package gr.rtlan.schedule.finances.converter.context;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateTreasuryAccountContext {

    private final AgendaApplicationTeam team;
    private final String displayName;
    private final AgendaApplicationUser owner;
}
