package gr.rtlan.schedule.health.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

public record UpdateMacroRangesRequest(
    @NotEmpty List<@Valid MacroRangeUpsertItem> ranges
) {}
