package gr.rtlan.schedule.notes.dto;

import java.time.Instant;
import java.util.UUID;

public record NoteEntryDto(
    UUID uuid,
    String title,
    String body,
    boolean teamWideVisibility,
    boolean archived,
    UUID primaryFolderUuid,
    String primaryFolderTitle,
    Instant updatedAt
) {}
