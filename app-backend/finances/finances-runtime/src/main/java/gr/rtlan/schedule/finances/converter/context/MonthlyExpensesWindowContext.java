package gr.rtlan.schedule.finances.converter.context;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class MonthlyExpensesWindowContext {

    private final LocalDate start;
    private final LocalDate end;

    public static MonthlyExpensesWindowContext fullMonths(int months, ZoneId zone) {
        LocalDate today = LocalDate.now(zone);
        YearMonth endMonth = YearMonth.from(today).minusMonths(1);
        YearMonth startMonth = endMonth.minusMonths(months - 1);
        return new MonthlyExpensesWindowContext(startMonth.atDay(1), endMonth.atEndOfMonth());
    }
}
