package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.finances.cache.EvictMonthlyReportsCache;
import gr.rtlan.schedule.finances.converter.context.CreateYearlyBudgetContext;
import gr.rtlan.schedule.finances.converter.context.CreateYearlyBudgetLineContext;
import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.domain.YearlyBudget;
import gr.rtlan.schedule.finances.domain.YearlyBudgetLine;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.repo.BudgetEntryRepository;
import gr.rtlan.schedule.finances.repo.YearlyBudgetLineRepository;
import gr.rtlan.schedule.finances.repo.YearlyBudgetRepository;
import gr.rtlan.schedule.finances.validator.UniqueYearlyBudgetContext;
import gr.rtlan.schedule.finances.validator.UniqueYearlyBudgetValidator;
import gr.rtlan.schedule.finances.validator.YearlyBudgetAccessValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class YearlyBudgetCommandService {

    private final YearlyBudgetRepository yearlyBudgetRepository;
    private final YearlyBudgetLineRepository yearlyBudgetLineRepository;
    private final BudgetEntryRepository budgetEntryRepository;
    private final AgendaApplicationTeamRepository teamRepository;
    private final YearlyBudgetAccessValidator accessValidator;
    private final ConversionService conversionService;
    private final UniqueYearlyBudgetValidator uniqueYearlyBudgetValidator;

    @Transactional
    @EvictMonthlyReportsCache
    public YearlyBudget createYearlyBudget(
        UUID teamId,
        int fiscalYear,
        boolean seedFromAllEntries,
        List<UUID> selectedEntryIds,
        Map<UUID, BigDecimal> amountOverrides
    ) {
        LOG.debug("[YearlyBudget.create] teamId={} year={} seedAll={} selectedIds={} overrides={}",
            teamId, fiscalYear, seedFromAllEntries,
            selectedEntryIds != null ? selectedEntryIds.size() : 0,
            amountOverrides != null ? amountOverrides.size() : 0);

        accessValidator.requireTeamScope(teamId, fiscalYear);

        AgendaApplicationTeam team = teamRepository.findById(teamId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.FINANCES_TEAM_NOT_FOUND));

        uniqueYearlyBudgetValidator.validate(new UniqueYearlyBudgetContext(teamId, fiscalYear));

        YearlyBudget header = conversionService.convert(new CreateYearlyBudgetContext(team, fiscalYear), YearlyBudget.class);
        header = yearlyBudgetRepository.save(header);
        LOG.info("[YearlyBudget.create] CREATED headerId={} teamId={} year={}", header.getId(), teamId, fiscalYear);

        if (seedFromAllEntries || (selectedEntryIds != null && !selectedEntryIds.isEmpty())) {
            Collection<BudgetEntry> seedEntries = resolveSeedEntries(teamId, team, seedFromAllEntries, selectedEntryIds);
            int[] counts = addLinesToHeader(header, seedEntries, amountOverrides);
            LOG.info("[YearlyBudget.create] seeded headerId={} createdLines={} skippedExisting={}",
                header.getId(), counts[0], counts[1]);
        }

        return header;
    }

    @Transactional
    @EvictMonthlyReportsCache
    public YearlyBudget addLinesToYearlyBudget(
        UUID teamId,
        UUID yearlyBudgetId,
        List<UUID> budgetEntryIds,
        Map<UUID, BigDecimal> amountOverrides
    ) {
        LOG.debug("[YearlyBudget.addLines] teamId={} headerId={} entryIds={} overrides={}",
            teamId,
            yearlyBudgetId,
            budgetEntryIds != null ? budgetEntryIds.size() : 0,
            amountOverrides != null ? amountOverrides.size() : 0);

        accessValidator.requireYearlyBudgetId(yearlyBudgetId);
        accessValidator.requireBudgetEntryIds(budgetEntryIds);

        YearlyBudget header = yearlyBudgetRepository.findById(yearlyBudgetId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.YEARLY_BUDGET_NOT_FOUND));
        accessValidator.requireHeaderBelongsToTeam(header, teamId);

        List<BudgetEntry> entries = budgetEntryRepository.findAllById(budgetEntryIds)
            .stream()
            .filter(be -> be.getTeam() != null && teamId.equals(be.getTeam().getTeamId()))
            .toList();

        int[] counts = addLinesToHeader(header, entries, amountOverrides);
        LOG.info("[YearlyBudget.addLines] headerId={} added={} skipped={}", yearlyBudgetId, counts[0], counts[1]);
        return header;
    }

    @Transactional
    @EvictMonthlyReportsCache
    public YearlyBudgetLine updateYearlyBudgetLineAmount(UUID teamId, UUID yearlyBudgetId, UUID yearlyBudgetLineId, BigDecimal newAmount) {
        LOG.debug("[YearlyBudget.updateLine] teamId={} headerId={} lineId={} newAmount={}",
            teamId, yearlyBudgetId, yearlyBudgetLineId, newAmount);

        accessValidator.requireYearlyBudgetId(yearlyBudgetId);
        accessValidator.requireLineId(yearlyBudgetLineId);
        accessValidator.requireNonNegativeAmount(newAmount);

        YearlyBudgetLine line = yearlyBudgetLineRepository.findById(yearlyBudgetLineId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.YEARLY_BUDGET_LINE_NOT_FOUND));
        accessValidator.requireHeaderBelongsToTeam(line.getYearlyBudget(), teamId);
        accessValidator.requireLineBelongsToHeader(line, yearlyBudgetId);

        line.setAmountPlanned(newAmount);
        YearlyBudgetLine saved = yearlyBudgetLineRepository.save(line);
        LOG.info("[YearlyBudget.updateLine] headerId={} lineId={} amount={}", yearlyBudgetId, yearlyBudgetLineId, newAmount);
        return saved;
    }

    @Transactional
    @EvictMonthlyReportsCache
    public void deleteYearlyBudgetLine(UUID teamId, UUID yearlyBudgetId, UUID yearlyBudgetLineId) {
        LOG.debug("[YearlyBudget.deleteLine] teamId={} headerId={} lineId={}", teamId, yearlyBudgetId, yearlyBudgetLineId);

        accessValidator.requireYearlyBudgetId(yearlyBudgetId);
        accessValidator.requireLineId(yearlyBudgetLineId);

        YearlyBudgetLine line = yearlyBudgetLineRepository.findById(yearlyBudgetLineId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.YEARLY_BUDGET_LINE_NOT_FOUND));
        accessValidator.requireHeaderBelongsToTeam(line.getYearlyBudget(), teamId);
        accessValidator.requireLineBelongsToHeader(line, yearlyBudgetId);

        yearlyBudgetLineRepository.delete(line);
        LOG.info("[YearlyBudget.deleteLine] headerId={} lineId={} deleted", yearlyBudgetId, yearlyBudgetLineId);
    }

    @Transactional
    @EvictMonthlyReportsCache
    public void deleteYearlyBudget(UUID teamId, UUID yearlyBudgetId) {
        LOG.debug("[YearlyBudget.delete] teamId={} headerId={}", teamId, yearlyBudgetId);

        accessValidator.requireYearlyBudgetId(yearlyBudgetId);

        YearlyBudget header = yearlyBudgetRepository.findById(yearlyBudgetId)
            .orElseThrow(() -> FinancesException.of(FinancesApplicationError.YEARLY_BUDGET_NOT_FOUND));
        accessValidator.requireHeaderBelongsToTeam(header, teamId);

        yearlyBudgetLineRepository.deleteAllByYearlyBudget_Id(header.getId());
        yearlyBudgetRepository.delete(header);

        LOG.info("[YearlyBudget.delete] headerId={} deleted", yearlyBudgetId);
    }

    private Collection<BudgetEntry> resolveSeedEntries(
        UUID teamId,
        AgendaApplicationTeam team,
        boolean seedFromAllEntries,
        List<UUID> selectedEntryIds
    ) {
        if (seedFromAllEntries) {
            return budgetEntryRepository.findAllByTeam(team);
        }
        return budgetEntryRepository.findAllById(selectedEntryIds)
            .stream()
            .filter(be -> be.getTeam() != null && teamId.equals(be.getTeam().getTeamId()))
            .collect(Collectors.toList());
    }

    private int[] addLinesToHeader(YearlyBudget header, Collection<BudgetEntry> entries, Map<UUID, BigDecimal> amountOverrides) {
        Map<UUID, BigDecimal> overrides = amountOverrides == null ? Collections.emptyMap() : amountOverrides;

        Map<UUID, BudgetEntry> unique = entries.stream()
            .collect(Collectors.toMap(BudgetEntry::getId, be -> be, (a, b) -> a));

        int created = 0;
        int skipped = 0;
        for (BudgetEntry be : unique.values()) {
            BigDecimal planned = nonNegative(overrides.get(be.getId()), be.getExpectedAnnualAmount());

            boolean exists = yearlyBudgetLineRepository
                .findByYearlyBudget_IdAndBudgetEntry_Id(header.getId(), be.getId())
                .isPresent();

            if (exists) {
                skipped++;
                continue;
            }

            YearlyBudgetLine line = conversionService.convert(
                new CreateYearlyBudgetLineContext(header, be, planned), YearlyBudgetLine.class);
            yearlyBudgetLineRepository.save(line);
            created++;
        }
        return new int[] { created, skipped };
    }

    private static BigDecimal nonNegative(BigDecimal candidate, BigDecimal fallback) {
        BigDecimal value = candidate != null ? candidate : fallback;
        return (value != null && value.signum() >= 0) ? value : BigDecimal.ZERO;
    }
}
