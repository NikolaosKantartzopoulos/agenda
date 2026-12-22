package gr.rtlan.schedule.finances.converter.context;

import java.math.BigDecimal;

import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.domain.YearlyBudget;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateYearlyBudgetLineContext {

    private final YearlyBudget yearlyBudget;
    private final BudgetEntry budgetEntry;
    private final BigDecimal amountPlanned;
}
