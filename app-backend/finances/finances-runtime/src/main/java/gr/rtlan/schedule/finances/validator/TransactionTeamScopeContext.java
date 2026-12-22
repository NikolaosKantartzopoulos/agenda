package gr.rtlan.schedule.finances.validator;

import java.util.UUID;

public record TransactionTeamScopeContext(UUID teamId, UUID transactionTeamId) {}
