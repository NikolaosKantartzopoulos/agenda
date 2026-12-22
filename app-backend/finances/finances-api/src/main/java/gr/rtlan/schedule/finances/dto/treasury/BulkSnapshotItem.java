package gr.rtlan.schedule.finances.dto.treasury;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BulkSnapshotItem {
    @NotNull
    private UUID accountId;
    @NotNull
    private BigDecimal amount;
}
