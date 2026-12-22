package gr.rtlan.schedule.finances.dto;

import java.time.Instant;
import java.util.UUID;

import gr.rtlan.schedule.finances.enums.EconomicTransactionType;

public record CategoryDto(
    UUID id,
    UUID teamId,
    String displayName,
    EconomicTransactionType transactionType,
    String hexColor,
    Instant createdAt,
    Instant updatedAt
) {}
