package gr.rtlan.schedule.finances.validator;

import java.util.Set;
import java.util.UUID;

public record TreasurySnapshotAccountsContext(UUID teamId, Set<UUID> accountIds) {}
