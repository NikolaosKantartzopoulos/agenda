package gr.rtlan.schedule.calendar.validator;

import java.time.Instant;

public record EventEndAfterStartContext(Instant start, Instant end) {
}
