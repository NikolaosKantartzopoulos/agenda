package gr.rtlan.schedule.finances.converter.context;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;

import gr.rtlan.schedule.finances.dto.montly.MonthlyExpenseEntryDto;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class MonthlyExpensesResponseContext {

    private final List<MonthlyExpenseEntryDto> actualExpenses;
    private final Map<Integer, BigDecimal> baseTotalsByYear;
    private final LocalDate windowStart;
    private final LocalDate windowEnd;
    private final ZoneId zone;
}
