package gr.rtlan.schedule.finances.dto.ongoing;
import java.util.List;
import java.util.UUID;

public record OngoingSubDto(
    UUID id,
    String displayName,
    List<OngoingEntryDto> entries
) {}
