package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.TreasuryAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UniqueTreasuryAccountDisplayNameValidator implements Validator<UniqueTreasuryAccountDisplayNameContext> {

    private final TreasuryAccountRepository accounts;

    @Override
    public void validate(UniqueTreasuryAccountDisplayNameContext context) {
        String name = context.displayName().trim();
        boolean duplicate = context.excludeAccountIdOrNull() == null
            ? accounts.existsByTeam_TeamIdAndDisplayNameIgnoreCase(context.teamId(), name)
            : accounts.findAllByTeam_TeamIdOrderByDisplayNameAsc(context.teamId()).stream()
                .anyMatch(account -> account.getDisplayName().equalsIgnoreCase(name)
                    && !account.getAccountId().equals(context.excludeAccountIdOrNull()));
        if (duplicate) {
            throw FinancesException.of(FinancesApplicationError.TREASURY_ACCOUNT_ALREADY_EXISTS);
        }
    }
}
