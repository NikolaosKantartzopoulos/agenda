package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.user.UserSpendReportResponse;
import java.util.UUID;

public interface UserSpendReportService {
    UserSpendReportResponse build(UUID teamId,
        Integer months,
        String startMonth,
        String endMonth,
        String targetUsername);
}
