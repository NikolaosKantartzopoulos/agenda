package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.YearBudgetView;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetAddLinesRequest;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetCreateFromFinalizeRequest;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetHeaderResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetLineKeyAmountResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetSummaryResponse;
import gr.rtlan.schedule.finances.dto.yearlybudget.YearlyBudgetExpectedAmountDto;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.domain.YearlyBudget;
import gr.rtlan.schedule.finances.mapper.YearlyBudgetMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class YearlyBudgetServiceImpl implements YearlyBudgetService {

    private final YearlyBudgetQueryService queryService;
    private final YearlyBudgetCommandService commandService;
    private final YearlyBudgetMapper mapper;

    @Override
    public YearBudgetView getYearlyBudgetTree(UUID teamId, int fiscalYear) {
        return queryService.getYearlyBudgetTree(teamId, fiscalYear);
    }

    @Override
    public List<YearlyBudgetExpectedAmountDto> calculateExpenses(
        UUID teamId,
        TransactionFrequency freq,
        LocalDate from,
        LocalDate to
    ) {
        return queryService.calculateExpenses(teamId, freq, from, to);
    }

    @Override
    public void updateYearlyBudgetLineAmount(UUID teamId, UUID yearlyBudgetId, UUID lineId, BigDecimal amountPlanned) {
        commandService.updateYearlyBudgetLineAmount(teamId, yearlyBudgetId, lineId, amountPlanned);
    }

    @Override
    public void deleteYearlyBudgetLine(UUID teamId, UUID yearlyBudgetId, UUID lineId) {
        commandService.deleteYearlyBudgetLine(teamId, yearlyBudgetId, lineId);
    }

    @Override
    public void deleteYearlyBudget(UUID teamId, UUID yearlyBudgetId) {
        commandService.deleteYearlyBudget(teamId, yearlyBudgetId);
    }

    @Override
    public TeamYearlyBudgetHeaderResponse createFromFinalize(UUID teamId, TeamYearlyBudgetCreateFromFinalizeRequest req) {
        YearlyBudget header = commandService.createYearlyBudget(
            teamId,
            req.getYear(),
            false,
            Collections.emptyList(),
            Collections.emptyMap()
        );

        Map<UUID, BigDecimal> overrides = req.getEntries().stream()
            .collect(Collectors.toMap(
                entry -> entry.getPrototypeBudgetEntryId(),
                entry -> entry.getAmount() != null ? entry.getAmount() : BigDecimal.ZERO
            ));

        header = commandService.addLinesToYearlyBudget(
            teamId,
            header.getId(),
            req.getEntries().stream().map(entry -> entry.getPrototypeBudgetEntryId()).toList(),
            overrides
        );

        return mapper.toTeamHeaderResponse(header);
    }

    @Override
    public TeamYearlyBudgetHeaderResponse addLinesForTeam(UUID teamId, UUID yearlyBudgetId, TeamYearlyBudgetAddLinesRequest req) {
        YearlyBudget header = commandService.addLinesToYearlyBudget(
            teamId,
            yearlyBudgetId,
            req.getBudgetEntryIds(),
            req.getAmountOverrides()
        );
        return mapper.toTeamHeaderResponse(header);
    }

    @Override
    public TeamYearlyBudgetSummaryResponse getTeamYearlyBudgetSummary(UUID teamId, int fiscalYear) {
        BigDecimal total = queryService.getYearlyBudgetSummary(teamId, fiscalYear);
        return new TeamYearlyBudgetSummaryResponse(fiscalYear, total);
    }

    @Override
    public TeamYearlyBudgetHeaderResponse getTeamYearlyBudgetHeader(UUID teamId, int fiscalYear) {
        return mapper.toTeamHeaderResponse(queryService.getYearlyBudgetHeader(teamId, fiscalYear));
    }

    @Override
    public List<TeamYearlyBudgetHeaderResponse> listTeamYearlyBudgetsForTeam(UUID teamId) {
        return mapper.toTeamHeaderResponses(queryService.listYearlyBudgetsForTeam(teamId));
    }

    @Override
    public List<TeamYearlyBudgetLineKeyAmountResponse> listLinesForYear(UUID teamId, int fiscalYear) {
        return mapper.toTeamLineKeyAmountResponses(queryService.listLinesForYear(teamId, fiscalYear));
    }
}
