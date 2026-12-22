package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.YearBudgetView;
import gr.rtlan.schedule.finances.dto.yearlybudget.YearlyBudgetExpectedAmountDto;
import gr.rtlan.schedule.finances.dto.yearlybudget.YearlyBudgetLineKeyAmountDto;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.domain.YearlyBudget;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.mapper.YearBudgetTreeMapper;
import gr.rtlan.schedule.finances.repo.YearlyBudgetLineRepository;
import gr.rtlan.schedule.finances.repo.YearlyBudgetRepository;
import gr.rtlan.schedule.finances.repo.proj.YearlyBudgetLineKeyAmount;
import gr.rtlan.schedule.finances.validator.YearlyBudgetAccessValidator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Year;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class YearlyBudgetQueryService {

    private final YearlyBudgetRepository yearlyBudgetRepository;
    private final YearlyBudgetLineRepository yearlyBudgetLineRepository;
    private final YearlyBudgetAccessValidator accessValidator;
    private final YearBudgetTreeMapper treeMapper;

    @Transactional(readOnly = true)
    public UUID resolveTeamIdForBudget(UUID yearlyBudgetId) {
        accessValidator.requireYearlyBudgetId(yearlyBudgetId);
        return yearlyBudgetRepository.findById(yearlyBudgetId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.YEARLY_BUDGET_NOT_FOUND))
            .getTeam()
            .getTeamId();
    }

    @Transactional(readOnly = true)
    public YearBudgetView getYearlyBudgetTree(UUID teamId, int fiscalYear) {
        LOG.debug("[YearlyBudget.tree] teamId={} year={}", teamId, fiscalYear);

        accessValidator.requireTeamScope(teamId, fiscalYear);

        YearlyBudget header = findYearlyBudgetHeader(teamId, fiscalYear);

        List<gr.rtlan.schedule.finances.repo.proj.YearlyBudgetLineFlat> rows =
            yearlyBudgetLineRepository.findFlatByYearlyBudgetId(header.getId());

        YearBudgetView view = treeMapper.toTreeView(fiscalYear, header.getId(), rows);
        LOG.info("[YearlyBudget.tree] teamId={} year={} total={}", teamId, fiscalYear, view.getTotal());
        return view;
    }

    @Transactional(readOnly = true)
    public BigDecimal getYearlyBudgetSummary(UUID teamId, int fiscalYear) {
        LOG.debug("[YearlyBudget.summary] teamId={} year={}", teamId, fiscalYear);

        accessValidator.requireTeamScope(teamId, fiscalYear);
        YearlyBudget header = findYearlyBudgetHeader(teamId, fiscalYear);
        return yearlyBudgetLineRepository.sumAmountByYearlyBudgetId(header.getId()).orElse(BigDecimal.ZERO);
    }

    @Transactional(readOnly = true)
    public YearlyBudget getYearlyBudgetHeader(UUID teamId, int fiscalYear) {
        LOG.debug("[YearlyBudget.header] teamId={} year={}", teamId, fiscalYear);

        accessValidator.requireTeamScope(teamId, fiscalYear);
        return findYearlyBudgetHeader(teamId, fiscalYear);
    }

    @Transactional(readOnly = true)
    public List<YearlyBudget> listYearlyBudgetsForTeam(UUID teamId) {
        LOG.debug("[YearlyBudget.listForTeam] teamId={}", teamId);

        accessValidator.requireActiveMembership(teamId);
        accessValidator.requireTeam(teamId);
        return yearlyBudgetRepository.findAllByTeam_TeamIdOrderByFiscalYearDesc(teamId);
    }

    @Transactional(readOnly = true)
    public List<YearlyBudgetLineKeyAmountDto> listLinesForYear(UUID teamId, int fiscalYear) {
        LOG.debug("[YearlyBudget.listLinesForYear] teamId={} year={}", teamId, fiscalYear);
        accessValidator.requireTeamScope(teamId, fiscalYear);

        YearlyBudget header = findYearlyBudgetHeader(teamId, fiscalYear);
        return yearlyBudgetLineRepository
            .findKeyAmountByYearlyBudgetId(header.getId())
            .stream()
            .map(line -> new YearlyBudgetLineKeyAmountDto(line.getLineId(), line.getBudgetEntryId(), line.getAmountPlanned()))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<YearlyBudgetExpectedAmountDto> calculateExpenses(
        UUID teamId,
        TransactionFrequency freq,
        LocalDate dateFrom,
        LocalDate dateTo
    ) {
        accessValidator.requireActiveMembership(teamId);
        accessValidator.requireTeam(teamId);
        if (dateFrom == null || dateTo == null || dateTo.isBefore(dateFrom)) {
            throw FinancesException.of(FinancesApplicationError.VALIDATION_MISSING_REQUIRED_FIELD)
                .withMeta(Map.of("field", "date range"));
        }

        if (freq != TransactionFrequency.PER_YEAR) {
            LOG.warn("[YearlyBudget.calculateExpenses] Unsupported frequency {} – returning empty.", freq);
            return List.of();
        }

        int startYear = dateFrom.getYear();
        int endYear = dateTo.getYear();

        List<YearlyBudget> headers = yearlyBudgetRepository
            .findAllByTeam_TeamIdAndFiscalYearBetweenOrderByFiscalYearAsc(teamId, startYear, endYear);
        if (headers.isEmpty()) {
            return List.of();
        }

        Map<UUID, BigDecimal> totals = new HashMap<>();

        headers.stream()
            .map(header -> overlapFor(header, dateFrom, dateTo))
            .flatMap(Optional::stream)
            .flatMap(overlap -> yearlyBudgetLineRepository.findKeyAmountByYearlyBudgetId(overlap.budgetId()).stream()
                .map(line -> proratedEntry(line, overlap))
                .filter(Objects::nonNull))
            .forEach(entry -> totals.merge(entry.getKey(), entry.getValue(), BigDecimal::add));

        return totals.entrySet().stream()
            .map(entry -> new YearlyBudgetExpectedAmountDto(
                entry.getKey(),
                entry.getValue().setScale(2, RoundingMode.HALF_UP)
            ))
            .sorted(Comparator.comparing(YearlyBudgetExpectedAmountDto::budgetEntryId))
            .toList();
    }

    private YearlyBudget findYearlyBudgetHeader(UUID teamId, int fiscalYear) {
        return yearlyBudgetRepository.findByTeam_TeamIdAndFiscalYear(teamId, fiscalYear)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.YEARLY_BUDGET_NOT_FOUND));
    }

    private static Optional<YearOverlap> overlapFor(YearlyBudget header, LocalDate dateFrom, LocalDate dateTo) {
        int year = header.getFiscalYear();
        LocalDate yearStart = LocalDate.of(year, 1, 1);
        LocalDate yearEnd = LocalDate.of(year, 12, 31);

        LocalDate overlapStart = dateFrom.isAfter(yearStart) ? dateFrom : yearStart;
        LocalDate overlapEnd = dateTo.isBefore(yearEnd) ? dateTo : yearEnd;

        if (overlapEnd.isBefore(overlapStart)) {
            return Optional.empty();
        }

        long daysInYear = Year.isLeap(year) ? 366L : 365L;
        long overlappedDays = ChronoUnit.DAYS.between(overlapStart, overlapEnd) + 1;

        if (overlappedDays <= 0) {
            return Optional.empty();
        }

        return Optional.of(new YearOverlap(header.getId(), daysInYear, overlappedDays));
    }

    private static Map.Entry<UUID, BigDecimal> proratedEntry(YearlyBudgetLineKeyAmount line, YearOverlap overlap) {
        BigDecimal planned = Optional.ofNullable(line.getAmountPlanned()).orElse(BigDecimal.ZERO);
        if (planned.signum() == 0) {
            return null;
        }
        return Map.entry(
            line.getBudgetEntryId(),
            planned
                .multiply(BigDecimal.valueOf(overlap.overlappedDays()))
                .divide(BigDecimal.valueOf(overlap.daysInYear()), 8, RoundingMode.HALF_UP));
    }

    private record YearOverlap(UUID budgetId, long daysInYear, long overlappedDays) {}
}
