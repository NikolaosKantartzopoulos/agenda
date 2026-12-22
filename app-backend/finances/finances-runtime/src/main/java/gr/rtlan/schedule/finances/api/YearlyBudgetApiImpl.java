package gr.rtlan.schedule.finances.api;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.finances.dto.YearBudgetView;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetAddLinesRequest;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetCreateFromFinalizeRequest;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetHeaderResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetLineKeyAmountResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetSummaryResponse;
import gr.rtlan.schedule.finances.dto.yearlybudget.YearlyBudgetExpectedAmountDto;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.service.YearlyBudgetService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class YearlyBudgetApiImpl implements YearlyBudgetApi {

    private final YearlyBudgetService yearlyBudgetService;

    @Override
    public YearBudgetView getYearlyBudgetTree(UUID teamId, int fiscalYear) {
        return yearlyBudgetService.getYearlyBudgetTree(teamId, fiscalYear);
    }

    @Override
    public List<YearlyBudgetExpectedAmountDto> calculateExpenses(UUID teamId, TransactionFrequency freq, LocalDate from, LocalDate to) {
        return yearlyBudgetService.calculateExpenses(teamId, freq, from, to);
    }

    @Override
    public void updateYearlyBudgetLineAmount(UUID teamId, UUID yearlyBudgetId, UUID lineId, BigDecimal amountPlanned) {
        yearlyBudgetService.updateYearlyBudgetLineAmount(teamId, yearlyBudgetId, lineId, amountPlanned);
    }

    @Override
    public void deleteYearlyBudgetLine(UUID teamId, UUID yearlyBudgetId, UUID lineId) {
        yearlyBudgetService.deleteYearlyBudgetLine(teamId, yearlyBudgetId, lineId);
    }

    @Override
    public void deleteYearlyBudget(UUID teamId, UUID yearlyBudgetId) {
        yearlyBudgetService.deleteYearlyBudget(teamId, yearlyBudgetId);
    }

    @Override
    public TeamYearlyBudgetHeaderResponse createFromFinalize(UUID teamId, TeamYearlyBudgetCreateFromFinalizeRequest req) {
        return yearlyBudgetService.createFromFinalize(teamId, req);
    }

    @Override
    public TeamYearlyBudgetHeaderResponse addLinesForTeam(UUID teamId, UUID yearlyBudgetId, TeamYearlyBudgetAddLinesRequest req) {
        return yearlyBudgetService.addLinesForTeam(teamId, yearlyBudgetId, req);
    }

    @Override
    public TeamYearlyBudgetSummaryResponse getTeamYearlyBudgetSummary(UUID teamId, int fiscalYear) {
        return yearlyBudgetService.getTeamYearlyBudgetSummary(teamId, fiscalYear);
    }

    @Override
    public TeamYearlyBudgetHeaderResponse getTeamYearlyBudgetHeader(UUID teamId, int fiscalYear) {
        return yearlyBudgetService.getTeamYearlyBudgetHeader(teamId, fiscalYear);
    }

    @Override
    public List<TeamYearlyBudgetHeaderResponse> listTeamYearlyBudgetsForTeam(UUID teamId) {
        return yearlyBudgetService.listTeamYearlyBudgetsForTeam(teamId);
    }

    @Override
    public List<TeamYearlyBudgetLineKeyAmountResponse> listLinesForYear(UUID teamId, int fiscalYear) {
        return yearlyBudgetService.listLinesForYear(teamId, fiscalYear);
    }
}
