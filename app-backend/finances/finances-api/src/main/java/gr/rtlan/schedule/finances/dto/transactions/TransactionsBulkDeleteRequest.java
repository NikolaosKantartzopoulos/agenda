package gr.rtlan.schedule.finances.dto.transactions;

import jakarta.validation.constraints.NotEmpty;
import java.util.List;
import java.util.UUID;

public record TransactionsBulkDeleteRequest(@NotEmpty List<UUID> ids) {}
