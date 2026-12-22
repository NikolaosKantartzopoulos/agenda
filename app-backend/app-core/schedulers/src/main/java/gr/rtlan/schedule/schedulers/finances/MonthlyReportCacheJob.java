package gr.rtlan.schedule.schedulers.finances;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.scheduling.annotation.Schedules;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class MonthlyReportCacheJob {

    /**
     * Clears the 5-day monthly reports cache at exactly:
     * - 00:00 UTC on the 1st of the month
     * - 05:00 UTC on the 1st of the month
     */
    @Schedules({
        @Scheduled(cron = "0 0 0 1 * ?", zone = "UTC"),
        @Scheduled(cron = "0 0 5 1 * ?", zone = "UTC")
    })
    @CacheEvict(value = "monthlyReports", allEntries = true, cacheManager = "fiveDayCacheManager")
    public void clearMonthlyReportsCacheOnFirstOfMonth() {
        LOG.info("Monthly reports 5-day cache has been automatically cleared for the new month.");
    }
}
