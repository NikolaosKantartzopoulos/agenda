package gr.rtlan.schedule.finances.dto;

import gr.rtlan.schedule.finances.enums.TransactionFrequency;

import java.math.BigDecimal;
import java.util.UUID;

import jakarta.validation.constraints.PositiveOrZero;

public record BudgetEntryUpdateRequest(
    UUID subcategoryId,              // optional move to another subcategory
    String username,                 // optional change: null -> team-level, or specific user
    @PositiveOrZero BigDecimal expectedAnnualAmount, // optional
    TransactionFrequency frequency,  // optional
    String notes                     // optional
) {}
