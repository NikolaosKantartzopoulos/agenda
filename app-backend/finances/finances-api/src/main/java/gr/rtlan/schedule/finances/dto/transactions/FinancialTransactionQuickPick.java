package gr.rtlan.schedule.finances.dto.transactions;

import java.time.Instant;
import java.util.UUID;

public record FinancialTransactionQuickPick(
    UUID categoryId,
    UUID subcategoryId,
    UUID entryId,
    long occurrences,
    Instant lastUsedDate
) {}
