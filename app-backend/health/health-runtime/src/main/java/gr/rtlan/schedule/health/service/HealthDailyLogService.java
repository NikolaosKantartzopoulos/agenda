package gr.rtlan.schedule.health.service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import gr.rtlan.schedule.health.dto.DailyLogRequest;
import gr.rtlan.schedule.health.dto.DailyLogResponse;

public interface HealthDailyLogService {

    DailyLogResponse getByDate(UUID teamId, String username, LocalDate logDate);

    List<DailyLogResponse> getByDateRange(UUID teamId, String username, LocalDate from, LocalDate to);

    DailyLogResponse create(UUID teamId, String username, DailyLogRequest request);

    DailyLogResponse replace(UUID teamId, String username, LocalDate logDate, DailyLogRequest request);

    void delete(UUID teamId, String username, LocalDate logDate);
}
