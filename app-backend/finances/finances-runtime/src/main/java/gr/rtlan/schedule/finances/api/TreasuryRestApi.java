package gr.rtlan.schedule.finances.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.finances.dto.treasury.BulkSnapshotRequest;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryAccountDto;
import gr.rtlan.schedule.finances.dto.treasury.TreasuryMatrixDto;
import gr.rtlan.schedule.finances.dto.treasury.TreasurySnapshotDto;
import gr.rtlan.schedule.finances.dto.treasury.UpsertTreasuryAccountRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/finances/treasury")
@RequiredArgsConstructor
@Tag(name = "Finances · Treasury")
public class TreasuryRestApi {

    private final TreasuryApi treasuryApi;

    @PostMapping
    @Operation(summary = "Create a treasury account")
    public TreasuryAccountDto create(
        @ActiveTeamId UUID teamId,
        @RequestBody @Valid UpsertTreasuryAccountRequest req
    ) {
        return treasuryApi.createAccount(teamId, req);
    }

    @PostMapping("/snapshots/bulk")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Create treasury snapshots in bulk")
    public void createSnapshotsBulk(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "overwrite", defaultValue = "true") boolean overwrite,
        @RequestBody @Valid BulkSnapshotRequest request
    ) {
        treasuryApi.createSnapshotsBulk(teamId, request, overwrite);
    }

    @GetMapping("/matrix")
    @Operation(summary = "Get treasury matrix by date range")
    public TreasuryMatrixDto matrixByDates(
        @ActiveTeamId UUID teamId,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return treasuryApi.matrixByDates(teamId, from, to);
    }

    @GetMapping("/matrix/yearly-averages")
    @Operation(summary = "Get treasury matrix yearly averages")
    public TreasuryMatrixDto matrixYearlyAverages(@ActiveTeamId UUID teamId) {
        return treasuryApi.matrixYearlyAverages(teamId);
    }

    @GetMapping("/accounts")
    @Operation(summary = "List treasury accounts")
    public List<TreasuryAccountDto> list(@ActiveTeamId UUID teamId) {
        return treasuryApi.listAccounts(teamId);
    }

    @GetMapping("/snapshots")
    @Operation(summary = "List treasury snapshots for a date")
    public List<TreasurySnapshotDto> listSnapshotsOfDate(
        @ActiveTeamId UUID teamId,
        @RequestParam("date") @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return treasuryApi.listSnapshotsOfDate(teamId, date);
    }

    @PatchMapping("/{accountId}")
    @Operation(summary = "Update a treasury account")
    public TreasuryAccountDto patch(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID accountId,
        @RequestBody @Valid UpsertTreasuryAccountRequest req
    ) {
        return treasuryApi.patchAccount(teamId, accountId, req);
    }

    @DeleteMapping("/{accountId}")
    @Operation(summary = "Delete a treasury account")
    public void delete(@ActiveTeamId UUID teamId, @PathVariable UUID accountId) {
        treasuryApi.deleteAccount(teamId, accountId);
    }

    @DeleteMapping("/snapshots")
    @Operation(summary = "Delete treasury snapshots for a date")
    public void deleteSnapshotsOfDate(
        @ActiveTeamId UUID teamId,
        @RequestParam("date") @NotNull @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        treasuryApi.deleteSnapshotsOfDate(teamId, date);
    }
}
