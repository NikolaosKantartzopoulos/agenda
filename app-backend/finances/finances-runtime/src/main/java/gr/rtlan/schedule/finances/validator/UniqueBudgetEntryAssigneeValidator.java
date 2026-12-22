package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UniqueBudgetEntryAssigneeValidator implements Validator<UniqueBudgetEntryAssigneeContext> {

    private final BudgetEntryRepository budgetRepo;

    @Override
    public void validate(UniqueBudgetEntryAssigneeContext context) {
        boolean duplicate;
        if (context.usernameOrNull() == null) {
            duplicate = context.excludeEntryIdOrNull() == null
                ? budgetRepo.findByTeam_TeamIdAndSubcategory_IdAndUserIsNull(
                    context.teamId(), context.subcategoryId()
                ).isPresent()
                : budgetRepo.existsByTeam_TeamIdAndSubcategory_IdAndUserIsNullAndIdNot(
                    context.teamId(), context.subcategoryId(), context.excludeEntryIdOrNull()
                );
        } else {
            duplicate = context.excludeEntryIdOrNull() == null
                ? budgetRepo.findByTeam_TeamIdAndSubcategory_IdAndUser_Username(
                    context.teamId(), context.subcategoryId(), context.usernameOrNull()
                ).isPresent()
                : budgetRepo.existsByTeam_TeamIdAndSubcategory_IdAndUser_UsernameAndIdNot(
                    context.teamId(),
                    context.subcategoryId(),
                    context.usernameOrNull(),
                    context.excludeEntryIdOrNull()
                );
        }
        if (duplicate) {
            throw FinancesException.of(FinancesApplicationError.BUDGET_ENTRY_DUPLICATE)
                .withMeta(Map.of(
                    "subcategoryId", context.subcategoryId(),
                    "username", context.usernameOrNull() != null ? context.usernameOrNull() : "COMMON"
                ));
        }
    }
}
