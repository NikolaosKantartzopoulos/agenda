package gr.rtlan.schedule.calendar.service;

import java.time.Instant;

public enum PastEntriesMode {
    FUTURE_ONLY, ALL, PAST_ONLY;

    public static PastEntriesMode fromParam(String param) {
        if (param == null) return FUTURE_ONLY;
        return switch (param.toLowerCase()) {
            case "true" -> ALL;
            case "only" -> PAST_ONLY;
            default -> FUTURE_ONLY;
        };
    }

    public boolean matches(Instant eventTime, Instant now) {
        if (eventTime == null) return true;
        return switch (this) {
            case ALL -> true;
            case FUTURE_ONLY -> !eventTime.isBefore(now);
            case PAST_ONLY -> eventTime.isBefore(now);
        };
    }
}
