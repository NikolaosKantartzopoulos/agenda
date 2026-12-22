package gr.rtlan.schedule.finances.validator;

import gr.rtlan.schedule.common.validation.Validator;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.YearlyBudgetRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class UniqueYearlyBudgetValidator implements Validator<UniqueYearlyBudgetContext> {

    private final YearlyBudgetRepository yearlyBudgetRepository;

    @Override
    public void validate(UniqueYearlyBudgetContext context) {
        yearlyBudgetRepository.findByTeam_TeamIdAndFiscalYear(context.teamId(), context.fiscalYear())
            .ifPresent(existingHeader -> {
                LOG.warn("[YearlyBudget.create] already exists teamId={} year={} id={}",
                    context.teamId(), context.fiscalYear(), existingHeader.getId());
                throw FinancesException.of(FinancesApplicationError.YEARLY_BUDGET_ALREADY_EXISTS)
                    .withMeta(Map.of("teamId", context.teamId(), "fiscalYear", context.fiscalYear()));
            });
    }
}
