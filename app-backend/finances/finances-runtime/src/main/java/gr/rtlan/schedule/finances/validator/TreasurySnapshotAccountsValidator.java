package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.domain.TreasuryAccount;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.TreasuryAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class TreasurySnapshotAccountsValidator implements Validator<TreasurySnapshotAccountsContext> {

    private final TreasuryAccountRepository accounts;

    @Override
    public void validate(TreasurySnapshotAccountsContext context) {
        Set<UUID> accountIds = context.accountIds();
        if (accountIds == null || accountIds.isEmpty()) {
            return;
        }

        List<TreasuryAccount> accList = accounts.findAllById(accountIds);
        if (accList.size() != accountIds.size()) {
            Set<UUID> found = accList.stream().map(TreasuryAccount::getAccountId).collect(Collectors.toSet());
            Set<UUID> missing = new LinkedHashSet<>(accountIds);
            missing.removeAll(found);
            throw FinancesException.of(
                FinancesApplicationError.TREASURY_UNKNOWN_ACCOUNT_IDS,
                "Unknown account ids: " + missing
            );
        }
        boolean teamMismatch = accList.stream()
            .anyMatch(account -> account.getTeam() == null
                || !context.teamId().equals(account.getTeam().getTeamId()));
        if (teamMismatch) {
            throw FinancesException.of(FinancesApplicationError.TREASURY_ACCOUNT_TEAM_MISMATCH);
        }
    }
}
