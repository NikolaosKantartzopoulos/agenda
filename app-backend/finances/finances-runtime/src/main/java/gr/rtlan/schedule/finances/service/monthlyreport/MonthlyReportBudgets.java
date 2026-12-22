package gr.rtlan.schedule.finances.service.monthlyreport;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

public abstract class MonthlyReportBudgets {
    public abstract List<MonthlyReportBudgetRow> perYearRows(MonthlyReportType type, int year);
    public abstract List<MonthlyReportBudgetRow> ongoingRows(MonthlyReportType type, int year);
    public abstract List<MonthlyReportBudgetRow> oneOffRows(MonthlyReportType type, int year);
    public abstract BigDecimal totalPerYearIncome(int year);
    public abstract Set<MonthlyReportKey> ongoingKeys();
    public abstract Set<MonthlyReportKey> perYearKeys();
    public abstract Set<MonthlyReportKey> oneOffKeys();
}
