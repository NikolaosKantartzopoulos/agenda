package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.auth.dto.users.TeamMemberDto;
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

final class CalendarEmailFormatting {

    static final String HEADING_PREFIX = "📘 ";

    private CalendarEmailFormatting() {
    }

    static Map<String, String> loadDisplayNames(UserTeamRepository repository, List<TeamPublicInfoDto> teams) {
        return teams.stream()
            .flatMap(team -> repository.findMembersWithRole(team.teamId()).stream())
            .filter(member -> member.displayName() != null && !member.displayName().isBlank())
            .collect(Collectors.toMap(TeamMemberDto::username, member -> member.displayName().trim(),
                (first, second) -> first));
    }

    static String formatParticipantNames(List<String> usernames, Map<String, String> displayNames) {
        return usernames.stream()
            .map(username -> displayNames.getOrDefault(username, username))
            .collect(Collectors.joining(", "));
    }
}
