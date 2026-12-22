package gr.rtlan.schedule.notes.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FolderCreateRequest(
    @NotBlank @Size(max = 255) String title
) {}
