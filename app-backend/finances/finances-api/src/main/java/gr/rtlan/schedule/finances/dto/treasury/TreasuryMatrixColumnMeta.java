package gr.rtlan.schedule.finances.dto.treasury;

import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public final class TreasuryMatrixColumnMeta {
    private UUID accountId;
    private String displayName;
    private String currencyCode;           // usually EUR
    private String ownerUsername;          // nullable
    private String ownerPrimaryColorHex;   // nullable
}
