package gr.rtlan.schedule.auth.dto.users;

import java.util.List;

public record CurrentUserDto(
    String username,
    String displayName,
    String email,
    String timezone,
    boolean fitnessActive,
    String primaryColorHex,
    String secondaryColorHex,
    List<TeamPublicInfoDto> teams
) {}
