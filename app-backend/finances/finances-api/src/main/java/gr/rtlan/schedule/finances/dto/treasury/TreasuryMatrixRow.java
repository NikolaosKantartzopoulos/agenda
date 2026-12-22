package gr.rtlan.schedule.finances.dto.treasury;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** A single row in the table. `keyDate` or `keyYear` will be used depending on mode. */
@Data
@NoArgsConstructor
@AllArgsConstructor
public final class TreasuryMatrixRow {
    private LocalDate keyDate;       // used when mode = DATES
    private Integer keyYear;       // used when mode = YEARLY_AVERAGES
    private Map<UUID, BigDecimal> valuesByAccount; // column -> value
    private BigDecimal rowTotal;     // sum of all account values (same currency assumption)
}
