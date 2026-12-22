package gr.rtlan.schedule.health.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import gr.rtlan.schedule.health.dto.DailyLogResponse;

public interface HealthDailyLogQueryApi {

    DailyLogResponse getDailyLogByDate(UUID teamId, String username, LocalDate logDate);

    List<DailyLogResponse> getDailyLogsByDateRange(UUID teamId, String username, LocalDate from, LocalDate to);
}
