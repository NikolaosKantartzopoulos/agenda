package gr.rtlan.schedule.auth.validator;

import java.util.UUID;

public record TeamAdminRoleContext(String username, UUID teamId) {}
