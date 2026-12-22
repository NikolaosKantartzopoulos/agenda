package gr.rtlan.schedule.finances.service;

import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportDto;
import java.util.UUID;

public interface MonthlyReportService {
    MonthlyReportDto buildMonthlyReport(UUID teamId, MonthlyReportBuildRequest req);
}
