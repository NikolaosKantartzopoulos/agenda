package gr.rtlan.schedule.calendar.dto;

import java.util.List;

public record CalendarHomeTodayResponse(
    List<EventEntryDto> eventsToday,
    List<EventEntryDto> notifyToday
) {
}
