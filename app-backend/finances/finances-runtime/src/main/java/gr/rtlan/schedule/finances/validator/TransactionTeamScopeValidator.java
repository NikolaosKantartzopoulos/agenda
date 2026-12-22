package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import org.springframework.stereotype.Component;

@Component
public class TransactionTeamScopeValidator implements Validator<TransactionTeamScopeContext> {

    @Override
    public void validate(TransactionTeamScopeContext context) {
        if (!context.transactionTeamId().equals(context.teamId())) {
            throw FinancesException.of(FinancesApplicationError.TRANSACTION_TEAM_MISMATCH);
        }
    }
}
