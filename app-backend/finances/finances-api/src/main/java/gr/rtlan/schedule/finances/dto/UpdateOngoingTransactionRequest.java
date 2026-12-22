package gr.rtlan.schedule.finances.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.Positive;

public record UpdateOngoingTransactionRequest(
    String prototypeBudgetEntryId, // optional; if present we move the tx to this entry (must be ONGOING)
    @Positive BigDecimal amount,   // optional; must be > 0 when provided
    String transactionDate,        // optional; ISO "YYYY-MM-DD" or full instant/offset
    String note                    // optional; can be blank to clear
) {}
