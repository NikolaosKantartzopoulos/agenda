package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgets;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportKey;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportTx;

import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;

public interface MonthlyReportBucketService {

    Map<YearMonth, Map<MonthlyReportKey, BigDecimal>> build(
        MonthlyReportBuildRequest req,
        List<YearMonth> window,
        List<MonthlyReportTx> actuals,
        MonthlyReportBudgets budgets
    );
}
