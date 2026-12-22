package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.calendar.api.CalendarApi;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Daily hard-delete of events marked for deletion whose start time has passed.
 * Runs at 02:00 Europe/Athens so the previous local day's marked events are removed.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CalendarMarkedEventsCleanupJob {

    private final CalendarApi calendarApi;

    /** 02:00 Europe/Athens, once per day. */
    @Scheduled(cron = "0 0 2 * * ?", zone = "Europe/Athens")
    public void purgeMarkedPastEvents() {
        try {
            int removed = calendarApi.purgeMarkedPastEvents();
            if (removed > 0) {
                LOG.info("Marked calendar events cleanup finished: removed {} row(s)", removed);
            }
        } catch (Exception ex) {
            LOG.error("Marked calendar events cleanup job failed", ex);
        }
    }
}
