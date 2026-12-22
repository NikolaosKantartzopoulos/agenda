package gr.rtlan.schedule.finances.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.finances.dto.analysis.ExpectedBalanceResponse;
import gr.rtlan.schedule.finances.dto.compare.CompareRow;
import gr.rtlan.schedule.finances.dto.montly.MonthlyExpensesResponseDto;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportDto;
import gr.rtlan.schedule.finances.dto.user.UserSpendReportResponse;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.service.BudgetAnalysisService;
import gr.rtlan.schedule.finances.service.CompareService;
import gr.rtlan.schedule.finances.service.MonthlyExpensesService;
import gr.rtlan.schedule.finances.service.MonthlyReportService;
import gr.rtlan.schedule.finances.service.UserSpendReportService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class FinancesAnalyticsApiImpl implements FinancesAnalyticsApi {

    private final CompareService compareService;
    private final BudgetAnalysisService budgetAnalysisService;
    private final MonthlyExpensesService monthlyExpensesService;
    private final MonthlyReportService monthlyReportService;
    private final UserSpendReportService userSpendReportService;

    @Override
    public List<CompareRow> compare(UUID teamId, TransactionFrequency frequency, LocalDate from, LocalDate to) {
        return compareService.compare(teamId, frequency, from, to);
    }

    @Override
    public ExpectedBalanceResponse expectedBalance(UUID teamId, int year, int monthsPeriod) {
        return budgetAnalysisService.expectedBalance(teamId, year, monthsPeriod);
    }

    @Override
    public MonthlyExpensesResponseDto lastFullMonths(UUID teamId, int months) {
        return monthlyExpensesService.lastFullMonths(teamId, months);
    }

    @Override
    public MonthlyReportDto buildMonthlyReport(UUID teamId, MonthlyReportBuildRequest req) {
        return monthlyReportService.buildMonthlyReport(teamId, req);
    }

    @Override
    public UserSpendReportResponse userSpendReport(
        UUID teamId,
        Integer months,
        String startMonth,
        String endMonth,
        String targetUsername
    ) {
        return userSpendReportService.build(teamId, months, startMonth, endMonth, targetUsername);
    }
}
