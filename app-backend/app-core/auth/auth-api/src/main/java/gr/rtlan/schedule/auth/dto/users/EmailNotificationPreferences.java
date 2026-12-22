package gr.rtlan.schedule.auth.dto.users;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record EmailNotificationPreferences(
    @NotNull Boolean newEventEmailEnabled,
    @NotNull Boolean scheduleChangeEmailEnabled,
    @NotNull Boolean weeklyAgendaEmailEnabled,
    @NotNull Boolean tomorrowUpdatesEmailEnabled,
    @NotNull Boolean dailyEventsEmailEnabled,
    @NotNull @Min(0) @Max(23) Integer dailyEventsEmailHour
) {
}
