package gr.rtlan.schedule.finances.dto.ongoing;

import java.util.List;
import java.util.UUID;

public record OngoingCatDto(
    UUID id,
    String displayName,
    String transactionType,   // "INCOME" | "EXPENSE"
    String hexColor,          // nullable
    List<OngoingSubDto> subcategories
) {}
