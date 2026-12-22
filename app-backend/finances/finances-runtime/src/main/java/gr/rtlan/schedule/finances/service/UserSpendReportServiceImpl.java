package gr.rtlan.schedule.finances.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import gr.rtlan.schedule.finances.dto.user.UserSpendReportResponse;
import gr.rtlan.schedule.finances.dto.user.UserSpendRow;
import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import gr.rtlan.schedule.finances.repo.FinancialTransactionRepository;
import gr.rtlan.schedule.finances.repo.proj.PerYearBudgetEntryRow;
import gr.rtlan.schedule.finances.repo.proj.UserCatSubcatSum;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserSpendReportServiceImpl implements UserSpendReportService {

    private final FinancialTransactionRepository txRepo;
    private final BudgetEntryRepository beRepo;

    @Override
    public UserSpendReportResponse build(
        UUID teamId,
        Integer monthsOpt,
        String startMonthOpt,
        String endMonthOpt,
        String targetUsername // nullable
    ) {
        // window resolve
        LocalDate startDate;
        LocalDate endDate; // inclusive
        int months;
        if (startMonthOpt != null && endMonthOpt != null) {
            YearMonth startYm = YearMonth.parse(startMonthOpt);
            YearMonth endYm   = YearMonth.parse(endMonthOpt);
            startDate = startYm.atDay(1);
            endDate   = endYm.atEndOfMonth();
            months    = (int) startYm.until(endYm, ChronoUnit.MONTHS) + 1;
        } else {
            int monthCount = (monthsOpt == null || monthsOpt < 1) ? 6 : monthsOpt;
            YearMonth endYm   = YearMonth.from(LocalDate.now());
            YearMonth startYm = endYm.minusMonths(monthCount - 1);
            startDate = startYm.atDay(1);
            endDate   = endYm.atEndOfMonth();
            months    = monthCount;
        }

        Instant from = startDate.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant to   = endDate.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant(); // exclusive

        Map<UserSpendReportKey, BigDecimal> acc = new HashMap<>();

        // 1) TX sums by ENTRY owner
        final List<UserCatSubcatSum> txRows = (targetUsername != null && !targetUsername.isBlank())
            ? txRepo.sumExpensesByOwnerCatSubcatForUser(teamId, from, to, targetUsername)
            : txRepo.sumExpensesByOwnerCatSubcat(teamId, from, to);

        txRows.stream()
            .filter(projection -> includeUsername(projection.getOwnerUsername(), targetUsername))
            .forEach(projection -> acc.merge(
                new UserSpendReportKey(
                    projection.getOwnerUsername(),
                    projection.getCategoryId().toString(),
                    projection.getCategoryName(),
                    projection.getSubcategoryId().toString(),
                    projection.getSubcategoryName()),
                projection.getTotal(),
                BigDecimal::add));

        // 2) PER_YEAR entries for the same owner logic
        final List<PerYearBudgetEntryRow> beRows = (targetUsername != null && !targetUsername.isBlank())
            ? beRepo.findPerYearForTeamAndUser(teamId, targetUsername)
            : beRepo.findPerYearForTeam(teamId);

        beRows.stream()
            .filter(row -> includeUsername(row.getUsername(), targetUsername))
            .filter(row -> row.getCategoryType() == EconomicTransactionType.EXPENSE)
            .forEach(row -> {
                BigDecimal monthly = row.getAnnual()
                    .divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);
                BigDecimal windowSum = monthly.multiply(BigDecimal.valueOf(months));
                acc.merge(
                    new UserSpendReportKey(
                        row.getUsername(),
                        row.getCategoryId().toString(),
                        row.getCategoryName(),
                        row.getSubcategoryId().toString(),
                        row.getSubcategoryName()),
                    windowSum,
                    BigDecimal::add);
            });

        List<UserSpendRow> rows = acc.entrySet().stream()
            .map(entry -> new UserSpendRow(
                entry.getKey().username(),
                entry.getKey().catId(),
                entry.getKey().catName(),
                entry.getKey().subId(),
                entry.getKey().subName(),
                entry.getValue()))
            .sorted(Comparator
                .comparing(UserSpendRow::username, Comparator.nullsFirst(String::compareTo))
                .thenComparing(UserSpendRow::categoryName)
                .thenComparing(UserSpendRow::subcategoryName))
            .toList();

        return new UserSpendReportResponse(startDate, endDate, months, rows);
    }

    private static boolean includeUsername(String username, String targetUsername) {
        if (targetUsername != null && !targetUsername.isBlank()) {
            return true;
        }
        return username != null && !username.isBlank();
    }
}
