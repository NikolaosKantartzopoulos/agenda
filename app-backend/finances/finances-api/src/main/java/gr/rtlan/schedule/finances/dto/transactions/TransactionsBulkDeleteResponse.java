package gr.rtlan.schedule.finances.dto.transactions;

import java.util.List;
import java.util.UUID;

public record TransactionsBulkDeleteResponse(int requested, int deleted, List<UUID> failed) {}
