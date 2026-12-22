package gr.rtlan.schedule.health.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.auth.web.CurrentUsername;
import gr.rtlan.schedule.health.dto.DailyLogResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/health/daily-logs")
@RequiredArgsConstructor
@Tag(name = "Health · Daily Logs")
public class HealthDailyLogQueryRestApi {

    private final HealthDailyLogQueryApi healthDailyLogQueryApi;

    @GetMapping("/{logDate}")
    @Operation(summary = "Get a daily log by date")
    public DailyLogResponse getByDate(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String username,
        @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate logDate
    ) {
        return healthDailyLogQueryApi.getDailyLogByDate(teamId, username, logDate);
    }

    @GetMapping
    @Operation(summary = "Get daily logs by date range")
    public List<DailyLogResponse> getByDateRange(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String username,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return healthDailyLogQueryApi.getDailyLogsByDateRange(teamId, username, from, to);
    }
}
