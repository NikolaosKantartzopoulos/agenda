package gr.rtlan.schedule.notes.dto;

import java.time.Instant;
import java.util.UUID;

public record NoteFolderDto(
    UUID uuid,
    String title,
    UUID teamId,
    Instant createdAt,
    Instant updatedAt
) {}
