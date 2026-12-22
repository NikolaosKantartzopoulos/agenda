package gr.rtlan.schedule.finances.repo.proj;

import java.math.BigDecimal;

public interface BaseYearTotalRaw {
    Integer getFiscalYear();
    BigDecimal getTotal(); // sum of planned amounts (EXPENSE; ONE_OFF + PER_YEAR)
}
