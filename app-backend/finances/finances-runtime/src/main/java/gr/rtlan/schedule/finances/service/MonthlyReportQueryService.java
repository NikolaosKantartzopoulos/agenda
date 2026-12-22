package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportBudgets;
import gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportTx;

import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.Set;
import java.util.UUID;

public interface MonthlyReportQueryService {

    void ensureBudgetsForSelectedYears(UUID teamId, Set<Integer> years, MonthlyReportBuildRequest req);

    List<MonthlyReportTx> loadActuals(UUID teamId, List<YearMonth> window, ZoneId zone);

    MonthlyReportBudgets loadBudgets(UUID teamId, Set<Integer> years);
}
