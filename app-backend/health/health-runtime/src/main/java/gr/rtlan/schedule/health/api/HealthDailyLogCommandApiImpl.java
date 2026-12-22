package gr.rtlan.schedule.health.api;

import java.time.LocalDate;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.health.dto.DailyLogRequest;
import gr.rtlan.schedule.health.dto.DailyLogResponse;
import gr.rtlan.schedule.health.service.HealthDailyLogService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class HealthDailyLogCommandApiImpl implements HealthDailyLogCommandApi {

    private final HealthDailyLogService healthDailyLogService;

    @Override
    public DailyLogResponse createDailyLog(UUID teamId, String username, DailyLogRequest request) {
        return healthDailyLogService.create(teamId, username, request);
    }

    @Override
    public DailyLogResponse replaceDailyLog(UUID teamId, String username, LocalDate logDate, DailyLogRequest request) {
        return healthDailyLogService.replace(teamId, username, logDate, request);
    }

    @Override
    public void deleteDailyLog(UUID teamId, String username, LocalDate logDate) {
        healthDailyLogService.delete(teamId, username, logDate);
    }
}
