package gr.rtlan.schedule.auth.dto.users;

import gr.rtlan.schedule.common.enums.TeamRole;
import gr.rtlan.schedule.common.enums.MembershipStatus;

public record TeamMemberDto(
    String username,
    String displayName,
    String email,
    String timezone,
    boolean fitnessActive,
    TeamRole role,
    MembershipStatus status,     // INVITED, ACTIVE, DECLINED, or REMOVED
    String primaryColorHex,
    String secondaryColorHex
) {}
