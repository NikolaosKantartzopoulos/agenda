package gr.rtlan.schedule.finances.dto.treasury;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BulkSnapshotRequest {
    @NotNull
    private LocalDate referencesSnapshotDate;

    // Only set when editing an existing snapshot
    private LocalDate originalSnapshotDate;

    @NotEmpty
    @Valid
    private List<BulkSnapshotItem> items;
}
