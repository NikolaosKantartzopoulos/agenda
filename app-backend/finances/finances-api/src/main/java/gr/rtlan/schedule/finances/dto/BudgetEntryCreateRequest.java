package gr.rtlan.schedule.finances.dto;

import gr.rtlan.schedule.finances.enums.TransactionFrequency;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record BudgetEntryCreateRequest(
    @NotNull UUID subcategoryId,
    String username,                 // optional; null => team-level
    @NotNull @DecimalMin("0") BigDecimal expectedAnnualAmount,
    @NotNull TransactionFrequency frequency,
    String notes
) {}
