package gr.rtlan.schedule.auth.validator;

import java.util.UUID;

public record ActiveTeamMembershipContext(String username, UUID teamId) {}
