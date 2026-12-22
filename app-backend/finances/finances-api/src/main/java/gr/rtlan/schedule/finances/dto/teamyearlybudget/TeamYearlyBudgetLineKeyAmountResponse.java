package gr.rtlan.schedule.finances.dto.teamyearlybudget;

import java.math.BigDecimal;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamYearlyBudgetLineKeyAmountResponse {
    private UUID lineId;
    private UUID budgetEntryId;
    private BigDecimal amountPlanned;
}
