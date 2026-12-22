package gr.rtlan.schedule.finances.api;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.finances.dto.BudgetEntryCreateRequest;
import gr.rtlan.schedule.finances.dto.BudgetEntryDto;
import gr.rtlan.schedule.finances.dto.BudgetEntryUpdateRequest;
import gr.rtlan.schedule.finances.service.BudgetEntryService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class BudgetEntryApiImpl implements BudgetEntryApi {

    private final BudgetEntryService budgetEntryService;

    @Override
    public BudgetEntryDto create(UUID teamId, BudgetEntryCreateRequest req) {
        return budgetEntryService.create(teamId, req);
    }

    @Override
    public BudgetEntryDto update(UUID budgetEntryId, UUID teamId, BudgetEntryUpdateRequest req) {
        return budgetEntryService.update(budgetEntryId, teamId, req);
    }

    @Override
    public void delete(UUID budgetEntryId, UUID teamId) {
        budgetEntryService.delete(budgetEntryId, teamId);
    }

    @Override
    public BudgetEntryDto get(UUID budgetEntryId, UUID teamId) {
        return budgetEntryService.get(budgetEntryId, teamId);
    }

    @Override
    public List<BudgetEntryDto> listByTeam(UUID teamId) {
        return budgetEntryService.listByTeam(teamId);
    }
}
