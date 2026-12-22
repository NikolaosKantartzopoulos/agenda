package gr.rtlan.schedule.finances.dto.transactions;

import java.util.List;
import java.util.UUID;

public record FinancialTransactionBulkDeleteResult(List<UUID> deletedIds, List<UUID> failedIds) {}
