package gr.rtlan.schedule.finances.dto;

import gr.rtlan.schedule.finances.enums.TransactionFrequency;

import java.math.BigDecimal;
import java.util.UUID;

public record BudgetEntryDto(
    UUID id,
    UUID teamId,
    UUID subcategoryId,
    String username,                 // null for team-level
    BigDecimal expectedAnnualAmount,
    TransactionFrequency frequency,
    String notes
) {}
