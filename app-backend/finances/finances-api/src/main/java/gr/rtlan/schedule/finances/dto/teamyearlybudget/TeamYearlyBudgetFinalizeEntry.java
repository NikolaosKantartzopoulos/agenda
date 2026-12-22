package gr.rtlan.schedule.finances.dto.teamyearlybudget;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamYearlyBudgetFinalizeEntry {
    @NotNull private UUID prototypeBudgetEntryId;
    @NotNull private BigDecimal amount; // positive; BE stores absolute
    // Optional: present in FE, not required on BE
    private UUID categoryId;
    private UUID subcategoryId;
}
