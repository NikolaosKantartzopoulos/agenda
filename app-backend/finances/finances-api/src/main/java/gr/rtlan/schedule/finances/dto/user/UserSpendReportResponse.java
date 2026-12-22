package gr.rtlan.schedule.finances.dto.user;

import java.time.LocalDate;
import java.util.List;

public record UserSpendReportResponse(
    LocalDate startDateInclusive,
    LocalDate endDateInclusive,
    int months,
    List<UserSpendRow> rows
) {}
