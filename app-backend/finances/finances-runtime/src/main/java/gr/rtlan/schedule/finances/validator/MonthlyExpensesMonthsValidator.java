package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import org.springframework.stereotype.Component;

@Component
public class MonthlyExpensesMonthsValidator implements Validator<Integer> {

    @Override
    public void validate(Integer months) {
        if (months == null || months < 1) {
            throw FinancesException.of(FinancesApplicationError.MONTHLY_EXPENSES_MONTHS_INVALID);
        }
    }
}
