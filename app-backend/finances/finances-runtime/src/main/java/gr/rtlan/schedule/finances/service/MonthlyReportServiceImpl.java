package gr.rtlan.schedule.finances.service;

import static gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportSupport.monthsInclusive;
import static gr.rtlan.schedule.finances.service.monthlyreport.MonthlyReportSupport.yearsIn;

import java.util.UUID;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.auth.security.ActiveTeamContext;
import gr.rtlan.schedule.finances.converter.context.MonthlyReportAssemblyContext;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportBuildRequest;
import gr.rtlan.schedule.finances.dto.reports.MonthlyReportDto;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MonthlyReportServiceImpl implements MonthlyReportService {

    private final MonthlyReportQueryService queryService;
    private final MonthlyReportBucketService bucketService;
    private final ConversionService conversionService;
    private final ActiveTeamContext activeTeamContext;

    @Cacheable(
        value = "monthlyReports",
        key = "{#teamId, #req, @activeTeamContext.requireCurrentUserZone().getId()}",
        cacheManager = "fiveDayCacheManager"
    )
    @Transactional(readOnly = true)
    @Override
    public MonthlyReportDto buildMonthlyReport(UUID teamId, MonthlyReportBuildRequest req) {
        var zone = activeTeamContext.requireCurrentUserZone();
        var window = monthsInclusive(req.range().startMonth(), req.range().endMonth());
        var years = yearsIn(window);
        queryService.ensureBudgetsForSelectedYears(teamId, years, req);

        var actuals = queryService.loadActuals(teamId, window, zone);
        var budgets = queryService.loadBudgets(teamId, years);
        var buckets = bucketService.build(req, window, actuals, budgets);

        return conversionService.convert(
            new MonthlyReportAssemblyContext(window, buckets, budgets, actuals, years, req),
            MonthlyReportDto.class);
    }
}
