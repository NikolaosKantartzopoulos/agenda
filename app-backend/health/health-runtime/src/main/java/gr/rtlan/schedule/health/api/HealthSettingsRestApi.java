package gr.rtlan.schedule.health.api;

import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.auth.web.CurrentUsername;
import gr.rtlan.schedule.health.dto.MacroRangeDto;
import gr.rtlan.schedule.health.dto.UpdateMacroRangesRequest;
import gr.rtlan.schedule.health.dto.UserTargetsRequest;
import gr.rtlan.schedule.health.dto.UserTargetsResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@Tag(name = "Health · Settings")
public class HealthSettingsRestApi {

    private final HealthSettingsApi healthSettingsApi;

    @GetMapping("/api/v1/health/targets")
    @Operation(summary = "Get health targets for the current user")
    public UserTargetsResponse getUserTargets(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String username
    ) {
        return healthSettingsApi.getUserTargets(teamId, username);
    }

    @GetMapping("/api/v1/health/macro-ranges")
    @Operation(summary = "List macro ranges")
    public List<MacroRangeDto> listMacroRanges() {
        return healthSettingsApi.listMacroRanges();
    }

    @PutMapping("/api/v1/health/targets")
    @Operation(summary = "Upsert health targets for the current user")
    public UserTargetsResponse upsertUserTargets(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String username,
        @Valid @RequestBody UserTargetsRequest request
    ) {
        return healthSettingsApi.upsertUserTargets(teamId, username, request);
    }

    @PutMapping("/api/v1/health/macro-ranges")
    @Operation(summary = "Replace macro ranges")
    public List<MacroRangeDto> replaceMacroRanges(
        @Valid @RequestBody UpdateMacroRangesRequest request
    ) {
        return healthSettingsApi.replaceMacroRanges(request);
    }
}
