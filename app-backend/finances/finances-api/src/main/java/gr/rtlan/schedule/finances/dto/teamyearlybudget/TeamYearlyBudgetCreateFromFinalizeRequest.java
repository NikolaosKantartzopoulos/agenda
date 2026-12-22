package gr.rtlan.schedule.finances.dto.teamyearlybudget;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** FE finalize payload */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamYearlyBudgetCreateFromFinalizeRequest {
    @NotNull @Min(2000) private Integer year;
    @NotEmpty private List<TeamYearlyBudgetFinalizeEntry> entries;
}
