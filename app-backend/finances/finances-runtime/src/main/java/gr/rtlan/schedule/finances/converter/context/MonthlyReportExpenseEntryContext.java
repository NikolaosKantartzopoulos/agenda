package gr.rtlan.schedule.finances.converter.context;

import java.math.BigDecimal;
import java.time.YearMonth;

import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportKey;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class MonthlyReportExpenseEntryContext {

    private final YearMonth yearMonth;
    private final MonthlyReportKey key;
    private final BigDecimal value;
    private final EconomicTransactionType transactionType;
}
