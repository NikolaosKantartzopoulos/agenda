package gr.rtlan.schedule.targets.api;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.auth.web.CurrentUsername;
import gr.rtlan.schedule.targets.dto.TargetDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/targets")
@RequiredArgsConstructor
@Tag(name = "Targets · Query")
public class TargetQueryRestApi {

    private final TargetsApi targetsApi;

    @GetMapping
    @Operation(summary = "List targets for the current user")
    public List<TargetDto> getAllTargets(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId,
        @RequestParam(name = "period", required = false) String periodParam,
        @RequestParam(name = "dateFrom", required = false)
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom
    ) {
        return targetsApi.getAllTargets(teamId, userId, periodParam, dateFrom);
    }

    @GetMapping("/failed")
    @Operation(summary = "List failed long-term targets")
    public List<TargetDto> getFailedLongTermTargets(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId
    ) {
        return targetsApi.getFailedLongTermTargets(teamId, userId);
    }

    @GetMapping("/completed")
    @Operation(summary = "List completed long-term targets")
    public List<TargetDto> getCompletedLongTermTargets(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId
    ) {
        return targetsApi.getCompletedLongTermTargets(teamId, userId);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a target by id")
    public TargetDto getTargetById(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId,
        @PathVariable("id") UUID id
    ) {
        return targetsApi.getTargetById(teamId, userId, id);
    }
}
