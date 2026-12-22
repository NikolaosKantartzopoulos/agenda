package gr.rtlan.schedule.finances.dto.teamyearlybudget;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamYearlyBudgetSummaryResponse {
    private Integer fiscalYear;
    private BigDecimal total;
}
