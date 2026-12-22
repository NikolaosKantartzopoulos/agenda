package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class TransactionBudgetEntryValidator {

    private final BudgetEntryRepository budgetEntryRepo;

    public BudgetEntry resolve(TransactionBudgetEntryContext context) {
        UUID budgetEntryId = parseBudgetEntryId(context.budgetEntryId());
        BudgetEntry entry = loadRequired(budgetEntryId);
        assertValidForTransaction(entry, context.teamId(), context.frequency());
        return entry;
    }

    /** Re-reads the row immediately before flush to catch cross-transaction budget-entry changes. */
    public void reassertStillValid(UUID budgetEntryId, UUID teamId, TransactionFrequency frequency) {
        BudgetEntry entry = loadRequired(budgetEntryId);
        assertValidForTransaction(entry, teamId, frequency);
    }

    private UUID parseBudgetEntryId(String raw) {
        try {
            return UUID.fromString(raw);
        } catch (Exception ex) {
            throw FinancesException.of(FinancesApplicationError.TRANSACTION_INVALID_BUDGET_ENTRY_ID);
        }
    }

    private BudgetEntry loadRequired(UUID budgetEntryId) {
        return budgetEntryRepo.findById(budgetEntryId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.BUDGET_NOT_FOUND));
    }

    private void assertValidForTransaction(BudgetEntry entry, UUID teamId, TransactionFrequency frequency) {
        if (!entry.getTeam().getTeamId().equals(teamId)) {
            throw FinancesException.of(FinancesApplicationError.TRANSACTION_BUDGET_ENTRY_TEAM_MISMATCH);
        }
        if (entry.getFrequency() != frequency) {
            throw FinancesException.of(FinancesApplicationError.TRANSACTION_BUDGET_ENTRY_FREQUENCY_MISMATCH)
                .withMeta(Map.of("expected", frequency.name()));
        }
    }
}
