package gr.rtlan.schedule.finances.converter.context;

import java.math.BigDecimal;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.finances.domain.FinancialSubcategory;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateBudgetEntryContext {

    private final AgendaApplicationTeam team;
    private final FinancialSubcategory subcategory;
    private final AgendaApplicationUser user;
    private final BigDecimal expectedAnnualAmount;
    private final TransactionFrequency frequency;
    private final String notes;
}
