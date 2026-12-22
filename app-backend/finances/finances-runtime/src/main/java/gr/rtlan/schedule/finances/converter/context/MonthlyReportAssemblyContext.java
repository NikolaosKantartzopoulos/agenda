package gr.rtlan.schedule.finances.converter.context;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.Set;

import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgets;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportKey;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportTx;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class MonthlyReportAssemblyContext {

    private final List<YearMonth> window;
    private final Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> buckets;
    private final MonthlyReportBudgets budgets;
    private final List<MonthlyReportTx> actuals;
    private final Set<Integer> years;
    private final MonthlyReportBuildRequest request;
}
