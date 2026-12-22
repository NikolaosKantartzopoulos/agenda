package gr.rtlan.schedule.health.api;

import java.time.LocalDate;
import java.util.UUID;

import gr.rtlan.schedule.health.dto.DailyLogRequest;
import gr.rtlan.schedule.health.dto.DailyLogResponse;

public interface HealthDailyLogCommandApi {

    DailyLogResponse createDailyLog(UUID teamId, String username, DailyLogRequest request);

    DailyLogResponse replaceDailyLog(UUID teamId, String username, LocalDate logDate, DailyLogRequest request);

    void deleteDailyLog(UUID teamId, String username, LocalDate logDate);
}
