package gr.rtlan.schedule.calendar.api.errors;

import gr.rtlan.schedule.common.exceptions.ApplicationException;

public class CalendarException extends ApplicationException {

    public CalendarException(CalendarErrorCode code) {
        super(code);
    }

    public CalendarException(CalendarErrorCode code, String userMessage) {
        super(code, userMessage);
    }

    public static CalendarException of(CalendarErrorCode code) {
        return new CalendarException(code);
    }

    public static CalendarException of(CalendarErrorCode code, String userMessage) {
        return new CalendarException(code, userMessage);
    }

    public CalendarErrorCode getCode() {
        return (CalendarErrorCode) getError();
    }
}
