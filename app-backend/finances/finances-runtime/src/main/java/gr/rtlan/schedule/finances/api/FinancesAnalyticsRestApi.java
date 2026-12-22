package gr.rtlan.schedule.finances.api;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.finances.dto.analysis.ExpectedBalanceResponse;
import gr.rtlan.schedule.finances.dto.compare.CompareRow;
import gr.rtlan.schedule.finances.dto.montly.MonthlyExpensesResponseDto;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportDto;
import gr.rtlan.schedule.finances.dto.user.UserSpendReportResponse;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@Validated
@RequestMapping("/api/v1/finances/analytics")
@Tag(name = "Finances · Analytics")
public class FinancesAnalyticsRestApi {

    private final FinancesAnalyticsApi financesAnalyticsApi;

    @GetMapping("/compare/{kind:ongoing|per-year|one-off}")
    @Operation(summary = "Compare transactions by kind and date range")
    public List<CompareRow> compare(
        @ActiveTeamId UUID teamId,
        @PathVariable String kind,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        return financesAnalyticsApi.compare(teamId, TransactionFrequency.fromSlug(kind), fromDate, toDate);
    }

    @GetMapping("/expected-balance")
    @Operation(summary = "Get expected balance for the active team")
    public ExpectedBalanceResponse expectedBalance(
        @ActiveTeamId UUID teamId,
        @RequestParam int year,
        @RequestParam(name = "monthsPeriod", defaultValue = "12") int monthsPeriod
    ) {
        return financesAnalyticsApi.expectedBalance(teamId, year, monthsPeriod);
    }

    @GetMapping("/monthly-expenses/months/{months}")
    @Operation(summary = "Get monthly expenses for the last N full months")
    public MonthlyExpensesResponseDto monthlyExpenses(
        @ActiveTeamId UUID teamId,
        @PathVariable int months
    ) {
        return financesAnalyticsApi.lastFullMonths(teamId, months);
    }

    @PostMapping("/reports/monthly/build")
    @Operation(summary = "Build a monthly finances report")
    public MonthlyReportDto buildMonthlyReport(
        @ActiveTeamId UUID teamId,
        @Valid @RequestBody MonthlyReportBuildRequest request
    ) {
        return financesAnalyticsApi.buildMonthlyReport(teamId, request);
    }

    @GetMapping("/reports/user")
    @Operation(summary = "Get user spend report for the active team")
    public UserSpendReportResponse userSpendReport(
        @ActiveTeamId UUID teamId,
        @RequestParam(value = "months", required = false) Integer months,
        @RequestParam(value = "startMonth", required = false) String startMonth,
        @RequestParam(value = "endMonth", required = false) String endMonth
    ) {
        return financesAnalyticsApi.userSpendReport(teamId, months, startMonth, endMonth, null);
    }
}
