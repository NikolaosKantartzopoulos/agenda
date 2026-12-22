package gr.rtlan.schedule.targets.api;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.auth.web.CurrentUsername;
import gr.rtlan.schedule.targets.dto.CreateTargetRequest;
import gr.rtlan.schedule.targets.dto.TargetDto;
import gr.rtlan.schedule.targets.dto.UpdateEmojiRequest;
import gr.rtlan.schedule.targets.dto.UpdateTargetDescriptionRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/targets")
@RequiredArgsConstructor
@Tag(name = "Targets · Commands")
public class TargetCommandRestApi {

    private final TargetsApi targetsApi;

    @PostMapping
    @Operation(summary = "Create a target")
    public TargetDto createTarget(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId,
        @Valid @RequestBody CreateTargetRequest request
    ) {
        return targetsApi.createTarget(teamId, userId, request);
    }

    @PostMapping("/{id}/complete")
    @Operation(summary = "Mark a target as complete")
    public TargetDto markComplete(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId,
        @PathVariable("id") UUID id,
        @RequestParam(name = "date", required = false)
        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate explicitDate
    ) {
        return targetsApi.markComplete(teamId, userId, id, explicitDate);
    }

    @PostMapping("/{id}/fail")
    @Operation(summary = "Mark a target as failed")
    public TargetDto markFailed(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId,
        @PathVariable("id") UUID id
    ) {
        return targetsApi.markFailed(teamId, userId, id);
    }

    @PatchMapping("/{id}/description")
    @Operation(summary = "Update a target description")
    public TargetDto updateDescription(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId,
        @PathVariable("id") UUID id,
        @Valid @RequestBody UpdateTargetDescriptionRequest request
    ) {
        return targetsApi.updateDescription(teamId, userId, id, request);
    }

    @PatchMapping("/{id}/emoji")
    @Operation(summary = "Update a target emoji")
    public TargetDto updateEmoji(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId,
        @PathVariable("id") UUID id,
        @Valid @RequestBody UpdateEmojiRequest request
    ) {
        return targetsApi.updateEmoji(teamId, userId, id, request);
    }

    @DeleteMapping("/{id}/dates/{date}")
    @Operation(summary = "Remove a date from a target")
    public TargetDto removeDate(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId,
        @PathVariable("id") UUID id,
        @PathVariable("date") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return targetsApi.removeDate(teamId, userId, id, date);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a target")
    public void deleteTargetRow(
        @ActiveTeamId UUID teamId,
        @CurrentUsername String userId,
        @PathVariable("id") UUID id
    ) {
        targetsApi.deleteTargetRow(teamId, userId, id);
    }
}
