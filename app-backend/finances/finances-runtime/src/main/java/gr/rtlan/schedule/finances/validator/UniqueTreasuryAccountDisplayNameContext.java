package gr.rtlan.schedule.finances.validator;

import java.util.UUID;

public record UniqueTreasuryAccountDisplayNameContext(
    UUID teamId,
    String displayName,
    UUID excludeAccountIdOrNull
) {}
