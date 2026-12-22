package gr.rtlan.schedule.finances.api;

import gr.rtlan.schedule.finances.dto.analysis.ExpectedBalanceResponse;
import gr.rtlan.schedule.finances.dto.compare.CompareRow;
import gr.rtlan.schedule.finances.dto.montly.MonthlyExpensesResponseDto;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportDto;
import gr.rtlan.schedule.finances.dto.user.UserSpendReportResponse;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface FinancesAnalyticsApi {

    List<CompareRow> compare(UUID teamId, TransactionFrequency frequency, LocalDate from, LocalDate to);

    ExpectedBalanceResponse expectedBalance(UUID teamId, int year, int monthsPeriod);

    MonthlyExpensesResponseDto lastFullMonths(UUID teamId, int months);

    MonthlyReportDto buildMonthlyReport(UUID teamId, MonthlyReportBuildRequest req);

    UserSpendReportResponse userSpendReport(
        UUID teamId,
        Integer months,
        String startMonth,
        String endMonth,
        String targetUsername
    );
}
