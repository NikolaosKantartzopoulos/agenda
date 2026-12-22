package gr.rtlan.schedule.finances.dto.treasury;


import java.util.UUID;

public record TreasuryAccountDto(
    UUID accountId,
    UUID teamId,
    String displayName,
    String currencyCode,          // "EUR"
    String ownerUsername,
    String ownerDisplayName,
    String ownerPrimaryColorHex
) {}
