package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import org.springframework.stereotype.Component;

@Component
public class CompareDateRangeValidator implements Validator<CompareDateRangeContext> {

    @Override
    public void validate(CompareDateRangeContext context) {
        if (context.to().isBefore(context.from())) {
            throw FinancesException.of(FinancesApplicationError.COMPARE_DATE_RANGE_INVALID);
        }
    }
}
