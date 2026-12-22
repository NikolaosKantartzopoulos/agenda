package gr.rtlan.schedule.calendar.validator;

import java.time.Instant;

import gr.rtlan.schedule.calendar.api.errors.CalendarErrorCode;
import gr.rtlan.schedule.calendar.api.errors.CalendarException;
import gr.rtlan.schedule.common.validation.Validator;
import org.springframework.stereotype.Component;

@Component
public class EventEndAfterStartValidator implements Validator<EventEndAfterStartContext> {

    @Override
    public void validate(EventEndAfterStartContext context) {
        Instant start = context.start();
        Instant end = context.end();
        if (start == null || end == null) {
            return;
        }
        if (end.isBefore(start)) {
            throw CalendarException.of(CalendarErrorCode.EVENT_END_BEFORE_START);
        }
    }
}
