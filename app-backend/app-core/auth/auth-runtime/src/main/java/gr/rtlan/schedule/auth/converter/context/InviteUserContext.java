package gr.rtlan.schedule.auth.converter.context;

import java.time.Instant;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.common.enums.TeamRole;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class InviteUserContext {

    private final AgendaApplicationUser inviter;
    private final AgendaApplicationUser target;
    private final AgendaApplicationTeam team;
    private final TeamRole role;
    private final Instant invitedAt;
    private final String inviteNote;
}
