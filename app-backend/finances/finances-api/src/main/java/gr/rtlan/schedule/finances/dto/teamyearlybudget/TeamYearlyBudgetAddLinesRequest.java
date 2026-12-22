package gr.rtlan.schedule.finances.dto.teamyearlybudget;

import jakarta.validation.constraints.NotEmpty;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Add lines with optional per-entry overrides */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamYearlyBudgetAddLinesRequest {
    @NotEmpty private List<UUID> budgetEntryIds;
    private Map<UUID, BigDecimal> amountOverrides; // entryId -> amount (positive)
}
