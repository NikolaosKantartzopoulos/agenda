package gr.rtlan.schedule.finances.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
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
import gr.rtlan.schedule.finances.dto.YearBudgetView;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetAddLinesRequest;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetCreateFromFinalizeRequest;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetHeaderResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetLineKeyAmountResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetSummaryResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetUpdateLineAmountRequest;
import gr.rtlan.schedule.finances.dto.yearlybudget.YearlyBudgetExpectedAmountDto;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/finances/yearly-budgets")
@Validated
@RequiredArgsConstructor
@Tag(name = "Finances · Yearly Budgets")
public class TeamYearlyBudgetRestApi {

    private final YearlyBudgetApi yearlyBudgetApi;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a team yearly budget from finalize data")
    public TeamYearlyBudgetHeaderResponse createFromFinalize(
        @ActiveTeamId UUID teamId,
        @Valid @RequestBody TeamYearlyBudgetCreateFromFinalizeRequest req
    ) {
        return yearlyBudgetApi.createFromFinalize(teamId, req);
    }

    @PostMapping("/{yearlyBudgetId}/lines")
    @Operation(summary = "Add lines to a team yearly budget")
    public TeamYearlyBudgetHeaderResponse addLines(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID yearlyBudgetId,
        @Valid @RequestBody TeamYearlyBudgetAddLinesRequest req
    ) {
        return yearlyBudgetApi.addLinesForTeam(teamId, yearlyBudgetId, req);
    }

    @GetMapping("/expected")
    @Operation(summary = "Calculate expected yearly budget expenses")
    public List<YearlyBudgetExpectedAmountDto> expected(
        @ActiveTeamId UUID teamId,
        @RequestParam("freq") TransactionFrequency freq,
        @RequestParam("from") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
        @RequestParam("to") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return yearlyBudgetApi.calculateExpenses(teamId, freq, from, to);
    }

    @GetMapping("/{fiscalYear}/tree")
    @Operation(summary = "Get team yearly budget tree for a fiscal year")
    public YearBudgetView getTree(
        @ActiveTeamId UUID teamId,
        @PathVariable @Min(2000) int fiscalYear
    ) {
        return yearlyBudgetApi.getYearlyBudgetTree(teamId, fiscalYear);
    }

    @GetMapping("/{fiscalYear}/summary")
    @Operation(summary = "Get team yearly budget summary for a fiscal year")
    public TeamYearlyBudgetSummaryResponse getSummary(
        @ActiveTeamId UUID teamId,
        @PathVariable @Min(2000) int fiscalYear
    ) {
        return yearlyBudgetApi.getTeamYearlyBudgetSummary(teamId, fiscalYear);
    }

    @GetMapping("/{fiscalYear}")
    @Operation(summary = "Get team yearly budget header for a fiscal year")
    public TeamYearlyBudgetHeaderResponse getHeader(
        @ActiveTeamId UUID teamId,
        @PathVariable @Min(2000) int fiscalYear
    ) {
        return yearlyBudgetApi.getTeamYearlyBudgetHeader(teamId, fiscalYear);
    }

    @GetMapping
    @Operation(summary = "List team yearly budgets for the active team")
    public List<TeamYearlyBudgetHeaderResponse> listForTeam(@ActiveTeamId UUID teamId) {
        return yearlyBudgetApi.listTeamYearlyBudgetsForTeam(teamId);
    }

    @GetMapping("/{fiscalYear}/lines")
    @Operation(summary = "List team yearly budget lines for a fiscal year")
    public List<TeamYearlyBudgetLineKeyAmountResponse> listLinesForYear(
        @ActiveTeamId UUID teamId,
        @PathVariable @Min(2000) int fiscalYear
    ) {
        return yearlyBudgetApi.listLinesForYear(teamId, fiscalYear);
    }

    @PatchMapping("/{yearlyBudgetId}/lines/{lineId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Update a team yearly budget line amount")
    public void updateLineAmount(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID yearlyBudgetId,
        @PathVariable UUID lineId,
        @Valid @RequestBody TeamYearlyBudgetUpdateLineAmountRequest req
    ) {
        yearlyBudgetApi.updateYearlyBudgetLineAmount(teamId, yearlyBudgetId, lineId, req.getAmountPlanned());
    }

    @DeleteMapping("/{yearlyBudgetId}/lines/{lineId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a team yearly budget line")
    public void deleteLine(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID yearlyBudgetId,
        @PathVariable UUID lineId
    ) {
        yearlyBudgetApi.deleteYearlyBudgetLine(teamId, yearlyBudgetId, lineId);
    }

    @DeleteMapping("/{yearlyBudgetId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a team yearly budget")
    public void deleteYearlyBudget(@ActiveTeamId UUID teamId, @PathVariable UUID yearlyBudgetId) {
        yearlyBudgetApi.deleteYearlyBudget(teamId, yearlyBudgetId);
    }
}
