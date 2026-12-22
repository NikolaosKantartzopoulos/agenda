package gr.rtlan.schedule.finances.api;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.finances.dto.BudgetEntryCreateRequest;
import gr.rtlan.schedule.finances.dto.BudgetEntryDto;
import gr.rtlan.schedule.finances.dto.BudgetEntryUpdateRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/finances/budget-entries")
@Tag(name = "Finances · Budget Entries")
public class BudgetEntryRestApi {

    private final BudgetEntryApi budgetEntryApi;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a budget entry")
    public BudgetEntryDto create(@ActiveTeamId UUID teamId,
                                 @Valid @RequestBody BudgetEntryCreateRequest req) {
        return budgetEntryApi.create(teamId, req);
    }

    @GetMapping
    @Operation(summary = "List budget entries for the active team")
    public List<BudgetEntryDto> listForTeam(@ActiveTeamId UUID teamId) {
        return budgetEntryApi.listByTeam(teamId);
    }

    @GetMapping("/{budgetEntryId}")
    @Operation(summary = "Get a budget entry by id")
    public BudgetEntryDto get(@ActiveTeamId UUID teamId,
                              @PathVariable UUID budgetEntryId) {
        return budgetEntryApi.get(budgetEntryId, teamId);
    }

    @PutMapping("/{budgetEntryId}")
    @Operation(summary = "Update a budget entry")
    public BudgetEntryDto update(@ActiveTeamId UUID teamId,
                                 @PathVariable UUID budgetEntryId,
                                 @Valid @RequestBody BudgetEntryUpdateRequest req) {
        return budgetEntryApi.update(budgetEntryId, teamId, req);
    }

    @DeleteMapping("/{budgetEntryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a budget entry")
    public void delete(@ActiveTeamId UUID teamId,
                       @PathVariable UUID budgetEntryId) {
        budgetEntryApi.delete(budgetEntryId, teamId);
    }
}
