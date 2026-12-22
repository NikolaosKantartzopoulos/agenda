package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class BudgetEntryAccessValidator {

    private final BudgetEntryRepository budgetRepo;

    public BudgetEntry requireForTeam(UUID budgetEntryId, UUID teamId) {
        BudgetEntry entry = budgetRepo.findById(budgetEntryId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.BUDGET_NOT_FOUND)
                .withMeta(Map.of("budgetEntryId", budgetEntryId, "teamId", teamId)));

        if (!entry.getTeam().getTeamId().equals(teamId)) {
            throw FinancesException.of(FinancesApplicationError.BUDGET_NOT_FOUND)
                .withMeta(Map.of("budgetEntryId", budgetEntryId, "teamId", teamId));
        }

        return entry;
    }
}
