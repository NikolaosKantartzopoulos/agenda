package gr.rtlan.schedule.auth.dto.users;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record DailyEventsEmailPreferences(
    @NotNull Boolean enabled,
    @NotNull @Min(0) @Max(23) Integer hour
) {
}
