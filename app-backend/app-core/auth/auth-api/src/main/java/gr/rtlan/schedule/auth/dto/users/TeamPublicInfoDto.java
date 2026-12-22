package gr.rtlan.schedule.auth.dto.users;

import java.util.UUID;

import gr.rtlan.schedule.common.enums.MembershipStatus;
import gr.rtlan.schedule.common.enums.TeamRole;

public record TeamPublicInfoDto(UUID teamId, String teamName, TeamRole role, MembershipStatus status) {
}
