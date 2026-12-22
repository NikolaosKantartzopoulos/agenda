package gr.rtlan.schedule.finances.dto.transactions;

public record TransactionsTopPickResponse(
    String categoryId,
    String subcategoryId,
    String entryId,
    long occurrences,
    String lastUsedDate
) {}
