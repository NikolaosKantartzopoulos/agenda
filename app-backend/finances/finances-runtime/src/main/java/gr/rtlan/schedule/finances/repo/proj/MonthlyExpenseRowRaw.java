package gr.rtlan.schedule.finances.repo.proj;

import java.math.BigDecimal;

public interface MonthlyExpenseRowRaw {
    Integer getMonthNumber();     // 1..12
    String  getMonthName();       // e.g. "JANUARY"
    String  getCategoryName();    // category display
    String  getSubcategoryName(); // source display
    BigDecimal getValue();        // positive total for that (month,cat,sub)
}
