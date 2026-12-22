package gr.rtlan.schedule.notes.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NoteCreateRequest(
    @NotBlank @Size(max = 255) String title,
    String body,
    Boolean teamWideVisibility
) {}
