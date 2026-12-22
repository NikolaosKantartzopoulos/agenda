package gr.rtlan.schedule.finances.dto.treasury;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import lombok.Data;

/** Minimal DTO for listing snapshots of a specific date. */
@Data
public class TreasurySnapshotDto {
    private UUID snapshotId;
    private UUID accountId;
    private String accountDisplayName;
    private String currencyCode;
    private LocalDate referencesSnapshotDate;
    private BigDecimal amount;
}
