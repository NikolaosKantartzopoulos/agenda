package gr.rtlan.schedule.finances.dto.ongoing;

import java.util.UUID;

public record OngoingEntryDto(
    UUID id,
    String username,          // nullable
    String fallbackLabel      // "Common" if username == null; else username
) {}
