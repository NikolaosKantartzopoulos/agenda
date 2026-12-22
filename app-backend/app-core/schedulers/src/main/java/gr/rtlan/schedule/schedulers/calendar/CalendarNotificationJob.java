package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.calendar.domain.EventEntry;
import gr.rtlan.schedule.calendar.repo.EventEntryRepository;
import gr.rtlan.schedule.calendar.cache.EvictCalendarCaches;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CalendarNotificationJob {

    private final EventEntryRepository eventRepository;

    // Runs every day at 03:00:00 UTC
    @Scheduled(cron = "0 0 3 * * ?", zone = "UTC")
    @Transactional
    @EvictCalendarCaches
    public void rolloverPassedNotifications() {
        Instant now = Instant.now();
        List<EventEntry> events = eventRepository.findEventsForNotificationRollover(now);

        if (events.isEmpty()) {
            return;
        }

        int bumped = 0;
        int cleared = 0;

        for (EventEntry event : events) {
            Instant newNotify = calculateNextNotify(event.getEventDateTime(), now);

            // If the calculated interval is in the future, push the notification forward
            if (newNotify.isAfter(now)) {
                event.setNotifyDateTime(newNotify);
                bumped++;
            } else {
                // If the next interval is ALSO in the past, it means we are too close to the event.
                // We set it to null so the job stops picking it up every single night.
                event.setNotifyDateTime(null);
                cleared++;
            }
        }

        eventRepository.saveAll(events);
        LOG.info("Calendar Notification Rollover complete: {} bumped forward, {} cleared (too close to event).", bumped, cleared);
    }

    /**
     * Exact 1:1 port of the JS suggestNotificationDate logic.
     * Subtracting Days using ChronoUnit exactly matches the JS MS_PER_DAY behavior.
     */
    private Instant calculateNextNotify(Instant eventDate, Instant now) {
        long diffMs = eventDate.toEpochMilli() - now.toEpochMilli();
        double diffDays = (double) diffMs / (24 * 60 * 60 * 1000L);

        long offsetDays;
        if (diffDays <= 3) {
            offsetDays = 1;
        } else if (diffDays <= 10) {
            offsetDays = 3;
        } else if (diffDays <= 30) {
            offsetDays = 7;
        } else if (diffDays <= 60) {
            offsetDays = 14;
        } else {
            offsetDays = 21;
        }

        Instant notifyTs = eventDate.minus(offsetDays, ChronoUnit.DAYS);

        // If somehow notify >= event, move 1 hour earlier
        if (!notifyTs.isBefore(eventDate)) {
            return eventDate.minus(1, ChronoUnit.HOURS);
        }

        return notifyTs;
    }
}
