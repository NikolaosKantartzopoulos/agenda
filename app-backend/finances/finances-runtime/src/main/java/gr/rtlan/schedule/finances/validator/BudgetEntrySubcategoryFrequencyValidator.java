package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class BudgetEntrySubcategoryFrequencyValidator implements Validator<BudgetEntrySubcategoryFrequencyContext> {

    private final BudgetEntryRepository budgetRepo;

    /** First entry on a subcategory sets frequency; later entries must match. */
    public TransactionFrequency resolveForCreate(UUID teamId, UUID subcategoryId, TransactionFrequency requested) {
        return findSubcategoryFrequencyExcluding(teamId, subcategoryId, null)
            .map(existing -> {
                if (requested != existing) {
                    throw frequencyMismatch(subcategoryId, existing, requested);
                }
                return existing;
            })
            .orElse(requested);
    }

    @Override
    public void validate(BudgetEntrySubcategoryFrequencyContext context) {
        findSubcategoryFrequencyExcluding(
            context.teamId(), context.subcategoryId(), context.excludeEntryIdOrNull()
        ).ifPresent(required -> {
            if (context.requested() != required) {
                throw frequencyMismatch(context.subcategoryId(), required, context.requested());
            }
        });
    }

    private Optional<TransactionFrequency> findSubcategoryFrequencyExcluding(
        UUID teamId,
        UUID subcategoryId,
        UUID excludeEntryIdOrNull
    ) {
        return budgetRepo.findAllByTeam_TeamIdAndSubcategory_IdOrderByUser_UsernameAsc(teamId, subcategoryId)
            .stream()
            .filter(entry -> excludeEntryIdOrNull == null || !entry.getId().equals(excludeEntryIdOrNull))
            .map(BudgetEntry::getFrequency)
            .findFirst();
    }

    private static FinancesException frequencyMismatch(
        UUID subcategoryId,
        TransactionFrequency required,
        TransactionFrequency requested
    ) {
        return FinancesException.of(FinancesApplicationError.BUDGET_ENTRY_FREQUENCY_MISMATCH)
            .withMeta(Map.of(
                "subcategoryId", subcategoryId,
                "requiredFrequency", required.name(),
                "requestedFrequency", requested.name()
            ));
    }
}
