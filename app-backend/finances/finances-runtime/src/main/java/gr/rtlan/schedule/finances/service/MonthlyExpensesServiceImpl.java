package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.auth.security.ActiveTeamContext;
import gr.rtlan.schedule.finances.converter.context.MonthlyExpensesResponseContext;
import gr.rtlan.schedule.finances.converter.context.MonthlyExpensesWindowContext;
import gr.rtlan.schedule.finances.dto.montly.MonthlyExpenseEntryDto;
import gr.rtlan.schedule.finances.dto.montly.MonthlyExpensesResponseDto;
import gr.rtlan.schedule.finances.repo.proj.BaseYearTotalRaw;
import gr.rtlan.schedule.finances.repo.proj.MonthlyExpenseRowRaw;
import gr.rtlan.schedule.finances.repo.spec.MonthlyExpensesRepository;
import gr.rtlan.schedule.finances.validator.MonthlyExpensesMonthsValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MonthlyExpensesServiceImpl implements MonthlyExpensesService {

    private final MonthlyExpensesRepository repo;
    private final MonthlyExpensesMonthsValidator monthlyExpensesMonthsValidator;
    private final ConversionService conversionService;
    private final ActiveTeamContext activeTeamContext;

    @Override
    public MonthlyExpensesResponseDto lastFullMonths(UUID teamId, int months) {
        monthlyExpensesMonthsValidator.validate(months);

        ZoneId zone = activeTeamContext.requireCurrentUserZone();
        MonthlyExpensesWindowContext window = MonthlyExpensesWindowContext.fullMonths(months, zone);

        List<MonthlyExpenseRowRaw> raw = repo.monthlyExpenseRows(teamId, window.getStart(), window.getEnd());
        List<MonthlyExpenseEntryDto> actualExpenses = raw.stream()
            .map(row -> conversionService.convert(row, MonthlyExpenseEntryDto.class))
            .toList();

        Map<Integer, BigDecimal> baseTotalsByYear = repo.baseExpenseTotalsByFiscalYear(teamId).stream()
            .collect(Collectors.toMap(BaseYearTotalRaw::getFiscalYear, this::nullToZero));

        return conversionService.convert(
            new MonthlyExpensesResponseContext(actualExpenses, baseTotalsByYear, window.getStart(), window.getEnd(), zone),
            MonthlyExpensesResponseDto.class);
    }

    private BigDecimal nullToZero(BaseYearTotalRaw row) {
        BigDecimal total = row.getTotal();
        return total != null ? total : BigDecimal.ZERO;
    }
}
