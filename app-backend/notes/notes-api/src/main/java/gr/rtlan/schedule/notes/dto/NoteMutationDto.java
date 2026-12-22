package gr.rtlan.schedule.notes.dto;

import java.time.Instant;
import java.util.UUID;

/** Existing response fields for note update, transfer and archive operations. */
public record NoteMutationDto(
    UUID uuid,
    String title,
    String body,
    boolean teamWideVisibility,
    UUID teamId,
    Instant createdAt,
    Instant updatedAt,
    boolean archived
) {}
