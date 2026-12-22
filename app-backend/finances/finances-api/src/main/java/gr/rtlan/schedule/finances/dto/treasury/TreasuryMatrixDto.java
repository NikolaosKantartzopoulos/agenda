package gr.rtlan.schedule.finances.dto.treasury;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TreasuryMatrixDto {
    private UUID teamId;
    private TreasuryMatrixMode mode;
    private LocalDate fromDate;  // null for yearly averages full-span
    private LocalDate toDate;    // null for yearly averages full-span
    private List<TreasuryMatrixColumnMeta> columns;
    private List<TreasuryMatrixRow> rows;
}
