package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class BudgetEntryAssigneeValidator {

    /**
     * Resolves the assignee username for a budget entry: owned subcategories force the owner;
     * shared subcategories accept Common (null) or an explicit team member.
     */
    public String resolveRequiredUsername(BudgetEntryAssigneeContext context) {
        String ownerUsername = context.sub().getOwner() != null ? context.sub().getOwner().getUsername() : null;
        String requested = (context.requestedUsernameOrNull() == null || context.requestedUsernameOrNull().isBlank())
            ? null
            : context.requestedUsernameOrNull().trim();

        if (ownerUsername != null) {
            if (requested != null && !ownerUsername.equals(requested)) {
                throw FinancesException.of(FinancesApplicationError.BUDGET_ENTRY_ASSIGNEE_MISMATCH)
                    .withMeta(Map.of(
                        "subcategoryId", context.sub().getId(),
                        "expectedUsername", ownerUsername,
                        "requestedUsername", requested
                    ));
            }
            return ownerUsername;
        }

        return requested;
    }
}
