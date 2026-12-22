package gr.rtlan.schedule.finances.dto.teamyearlybudget;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamYearlyBudgetHeaderResponse {
    private UUID id;
    private UUID teamId;
    private Integer fiscalYear;
}
