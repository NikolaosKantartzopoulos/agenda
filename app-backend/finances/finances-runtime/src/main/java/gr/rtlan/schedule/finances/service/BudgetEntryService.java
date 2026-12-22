package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.BudgetEntryCreateRequest;
import gr.rtlan.schedule.finances.dto.BudgetEntryDto;
import gr.rtlan.schedule.finances.dto.BudgetEntryUpdateRequest;
import java.util.List;
import java.util.UUID;

public interface BudgetEntryService {
    BudgetEntryDto create(UUID teamId, BudgetEntryCreateRequest req);
    BudgetEntryDto update(UUID budgetEntryId, UUID teamId, BudgetEntryUpdateRequest req);
    void delete(UUID budgetEntryId, UUID teamId);
    BudgetEntryDto get(UUID budgetEntryId, UUID teamId);
    List<BudgetEntryDto> listByTeam(UUID teamId);

    /** Creates missing owner budget entries for member-tied subcategories (idempotent). */
    void ensureBudgetEntriesForOwnedSubcategories(UUID teamId);

    /** Owned subcategories get one budget entry for the owner (amount zero until edited). */
    void createBudgetEntryForOwner(UUID teamId, UUID subcategoryId);
}
