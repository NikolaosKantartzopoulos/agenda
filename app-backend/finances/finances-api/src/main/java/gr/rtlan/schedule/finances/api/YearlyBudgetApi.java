package gr.rtlan.schedule.finances.api;

import gr.rtlan.schedule.finances.dto.YearBudgetView;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetAddLinesRequest;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetCreateFromFinalizeRequest;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetHeaderResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetLineKeyAmountResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetSummaryResponse;
import gr.rtlan.schedule.finances.dto.yearlybudget.YearlyBudgetExpectedAmountDto;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface YearlyBudgetApi {

    YearBudgetView getYearlyBudgetTree(UUID teamId, int fiscalYear);

    List<YearlyBudgetExpectedAmountDto> calculateExpenses(
        UUID teamId,
        TransactionFrequency freq,
        LocalDate from,
        LocalDate to
    );

    void updateYearlyBudgetLineAmount(UUID teamId, UUID yearlyBudgetId, UUID lineId, BigDecimal amountPlanned);

    void deleteYearlyBudgetLine(UUID teamId, UUID yearlyBudgetId, UUID lineId);

    void deleteYearlyBudget(UUID teamId, UUID yearlyBudgetId);

    TeamYearlyBudgetHeaderResponse createFromFinalize(UUID teamId, TeamYearlyBudgetCreateFromFinalizeRequest req);

    TeamYearlyBudgetHeaderResponse addLinesForTeam(UUID teamId, UUID yearlyBudgetId, TeamYearlyBudgetAddLinesRequest req);

    TeamYearlyBudgetSummaryResponse getTeamYearlyBudgetSummary(UUID teamId, int fiscalYear);

    TeamYearlyBudgetHeaderResponse getTeamYearlyBudgetHeader(UUID teamId, int fiscalYear);

    List<TeamYearlyBudgetHeaderResponse> listTeamYearlyBudgetsForTeam(UUID teamId);

    List<TeamYearlyBudgetLineKeyAmountResponse> listLinesForYear(UUID teamId, int fiscalYear);
}
