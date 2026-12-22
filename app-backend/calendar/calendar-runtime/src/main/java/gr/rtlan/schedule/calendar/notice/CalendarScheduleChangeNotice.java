package gr.rtlan.schedule.calendar.notice;

import java.time.Instant;
import java.util.UUID;

/**
 * Published inside the calendar write transaction when an event is created
 * or its start or end actually changes. Mail is sent after commit.
 */
public record CalendarScheduleChangeNotice(
    UUID teamId,
    UUID eventEntryId,
    String eventTitle,
    String locationLabel,
    String actorUsername,
    Instant previousStart,
    Instant previousEnd,
    Instant start,
    Instant end,
    boolean created
) {
}
