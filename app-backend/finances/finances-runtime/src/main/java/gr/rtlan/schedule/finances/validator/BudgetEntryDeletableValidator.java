package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.YearlyBudgetLineRepository;
import gr.rtlan.schedule.finances.repo.FinancialTransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class BudgetEntryDeletableValidator implements Validator<BudgetEntryDeletableContext> {

    private final YearlyBudgetLineRepository yearlyBudgetLineRepo;
    private final FinancialTransactionRepository txRepo;

    @Override
    public void validate(BudgetEntryDeletableContext context) {
        UUID budgetEntryId = context.budgetEntryId();
        UUID teamId = context.teamId();

        long lineCount = yearlyBudgetLineRepo.countByBudgetEntry_Id(budgetEntryId);
        if (lineCount > 0) {
            List<UUID> lineIds = yearlyBudgetLineRepo.findIdsByBudgetEntryId(budgetEntryId);
            LOG.warn("[BudgetEntry.delete] forbidden – used by {} yearly budget lines (budgetEntryId={})",
                lineCount, budgetEntryId);
            throw FinancesException.of(
                    FinancesApplicationError.BUDGET_DELETE_FORBIDDEN_HAS_LINES,
                    "Cannot delete: this budget entry is used by yearly budget lines."
                )
                .withMeta(Map.of(
                    "budgetEntryId", budgetEntryId,
                    "teamId", teamId,
                    "lineCount", lineCount,
                    "lineIds", lineIds
                ));
        }

        long txCount = txRepo.countByBudgetEntryId(budgetEntryId);
        if (txCount > 0) {
            List<UUID> txIds = txRepo.findIdsByBudgetEntryId(budgetEntryId);
            LOG.warn("[BudgetEntry.delete] forbidden – referenced by {} transactions (budgetEntryId={})",
                txCount, budgetEntryId);
            throw FinancesException.of(
                    FinancesApplicationError.BUDGET_DELETE_FORBIDDEN_HAS_TRANSACTIONS,
                    "Cannot delete: this budget entry is referenced by transactions."
                )
                .withMeta(Map.of(
                    "budgetEntryId", budgetEntryId,
                    "teamId", teamId,
                    "transactionCount", txCount,
                    "transactionIds", txIds
                ));
        }
    }
}
