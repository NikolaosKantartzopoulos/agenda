package gr.rtlan.schedule.health.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.health.dto.DailyLogResponse;
import gr.rtlan.schedule.health.service.HealthDailyLogService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class HealthDailyLogQueryApiImpl implements HealthDailyLogQueryApi {

    private final HealthDailyLogService healthDailyLogService;

    @Override
    public DailyLogResponse getDailyLogByDate(UUID teamId, String username, LocalDate logDate) {
        return healthDailyLogService.getByDate(teamId, username, logDate);
    }

    @Override
    public List<DailyLogResponse> getDailyLogsByDateRange(UUID teamId, String username, LocalDate from, LocalDate to) {
        return healthDailyLogService.getByDateRange(teamId, username, from, to);
    }
}
