package gr.rtlan.schedule.finances.dto.treasury;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpsertTreasuryAccountRequest(
    @NotBlank @Size(max = 64) String displayName,
    String ownerUsername // nullable
) {}
