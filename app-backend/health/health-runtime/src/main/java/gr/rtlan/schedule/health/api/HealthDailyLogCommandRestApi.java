package gr.rtlan.schedule.health.api;

import java.time.LocalDate;
import java.util.UUID;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.auth.web.CurrentUsername;
import gr.rtlan.schedule.health.dto.DailyLogRequest;
import gr.rtlan.schedule.health.dto.DailyLogResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/health/daily-logs")
@RequiredArgsConstructor
@Tag(name = "Health · Daily Log Commands")
public class HealthDailyLogCommandRestApi {

    private final HealthDailyLogCommandApi healthDailyLogCommandApi;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a daily log entry")
    public DailyLogResponse create(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String username,
        @Valid @RequestBody DailyLogRequest request
    ) {
        return healthDailyLogCommandApi.createDailyLog(teamId, username, request);
    }

    @PutMapping("/{logDate}")
    @Operation(summary = "Replace a daily log entry")
    public DailyLogResponse replace(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String username,
        @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate logDate,
        @Valid @RequestBody DailyLogRequest request
    ) {
        return healthDailyLogCommandApi.replaceDailyLog(teamId, username, logDate, request);
    }

    @DeleteMapping("/{logDate}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a daily log entry")
    public void delete(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String username,
        @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate logDate
    ) {
        healthDailyLogCommandApi.deleteDailyLog(teamId, username, logDate);
    }
}
