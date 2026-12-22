package gr.rtlan.schedule.finances.dto.transactions;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateOngoingTransactionRequest(
    @NotBlank String prototypeBudgetEntryId,
    @NotNull @DecimalMin("0.01") BigDecimal amount,
    String transactionDate,
    @Size(max = 2000) String note
) {}
