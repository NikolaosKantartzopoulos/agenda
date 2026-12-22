package gr.rtlan.schedule.auth.dto.users;

public record MeContextDto(
    CurrentUserDto currentUser,
    CurrentTeamDto currentTeam
) {}
