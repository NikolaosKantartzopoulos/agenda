package gr.rtlan.schedule.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DateShiftResult {
    private int events;
    private int transactions;
    private int snapshots;
    private int healthLogs;
    private int seasons;
    private int targetSuccessDates;
    private int failedTargets;
    private int signedDays;
}
