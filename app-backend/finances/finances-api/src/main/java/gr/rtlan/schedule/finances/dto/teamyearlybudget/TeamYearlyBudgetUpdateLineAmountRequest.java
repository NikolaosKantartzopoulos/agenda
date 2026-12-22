package gr.rtlan.schedule.finances.dto.teamyearlybudget;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamYearlyBudgetUpdateLineAmountRequest {
    @NotNull private BigDecimal amountPlanned; // must be >= 0 (service validates)
}
