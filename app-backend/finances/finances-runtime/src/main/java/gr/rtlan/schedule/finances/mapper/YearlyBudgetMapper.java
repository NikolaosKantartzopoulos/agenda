package gr.rtlan.schedule.finances.mapper;

import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetHeaderResponse;
import gr.rtlan.schedule.finances.dto.teamyearlybudget.TeamYearlyBudgetLineKeyAmountResponse;
import gr.rtlan.schedule.finances.dto.yearlybudget.YearlyBudgetLineKeyAmountDto;
import gr.rtlan.schedule.finances.domain.YearlyBudget;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class YearlyBudgetMapper {

    public TeamYearlyBudgetHeaderResponse toTeamHeaderResponse(YearlyBudget header) {
        return new TeamYearlyBudgetHeaderResponse(
            header.getId(),
            header.getTeam().getTeamId(),
            header.getFiscalYear()
        );
    }

    public List<TeamYearlyBudgetHeaderResponse> toTeamHeaderResponses(List<YearlyBudget> headers) {
        return headers.stream().map(this::toTeamHeaderResponse).toList();
    }

    public TeamYearlyBudgetLineKeyAmountResponse toTeamLineKeyAmountResponse(YearlyBudgetLineKeyAmountDto row) {
        return new TeamYearlyBudgetLineKeyAmountResponse(row.lineId(), row.budgetEntryId(), row.amountPlanned());
    }

    public List<TeamYearlyBudgetLineKeyAmountResponse> toTeamLineKeyAmountResponses(List<YearlyBudgetLineKeyAmountDto> rows) {
        return rows.stream().map(this::toTeamLineKeyAmountResponse).toList();
    }
}
