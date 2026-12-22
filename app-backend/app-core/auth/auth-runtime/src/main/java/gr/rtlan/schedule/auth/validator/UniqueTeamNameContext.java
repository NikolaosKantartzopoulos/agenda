package gr.rtlan.schedule.auth.validator;

import java.util.UUID;

public record UniqueTeamNameContext(String teamName, UUID excludeTeamIdOrNull) {}
