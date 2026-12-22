package gr.rtlan.schedule.calendar.repo.proj;

import java.util.UUID;

public interface EventSeriesEventCount {
    UUID getEventSeriesId();
    Long getEventCount();
}
