package gr.rtlan.schedule.calendar.api;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import gr.rtlan.schedule.calendar.dto.CalendarHomeTodayResponse;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import gr.rtlan.schedule.calendar.dto.EventEntryWriteRequest;
import gr.rtlan.schedule.calendar.dto.EventSeriesDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesListDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesWriteRequest;

public interface CalendarApi {

    CalendarHomeTodayResponse getHomeTodayEvents(UUID teamId, String userId, String tz, String includes);

    CalendarHomeTodayResponse getHomeEventsForDate(UUID teamId, String userId, String tz, LocalDate date, String includes);

    /**
     * Events with {@code eventDateTime} in {@code [fromInclusive, toInclusive]} (team timezone day bounds).
     */
    List<EventEntryDto> getDigestEventsInRange(
        UUID teamId,
        String userId,
        String tz,
        LocalDate fromInclusive,
        LocalDate toInclusive
    );

    /**
     * Events on {@code day} that were created or edited after {@code modifiedAfter}.
     */
    List<EventEntryDto> getDigestMidWeekTomorrowEvents(
        UUID teamId,
        String userId,
        String tz,
        LocalDate day,
        Instant modifiedAfter
    );

    List<EventEntryDto> getEventsNotifyToday(UUID teamId, String userId, String tz, String includes);

    List<EventEntryDto> getEventsToday(UUID teamId, String userId, String tz, String includes);

    List<EventEntryDto> getEventsByEventTime(UUID teamId, String userId, String pastEntriesParam, String includes);

    List<EventEntryDto> getEventsByNotifyTime(UUID teamId, String userId, String pastEntriesParam, String includes);

    List<EventSeriesListDto> getSeriesForTeam(UUID teamId, String userId, String pastEntriesParam, String includes);

    EventEntryDto getEvent(UUID teamId, UUID eventEntryId);

    EventEntryDto createEvent(UUID teamId, EventEntryWriteRequest body);

    EventSeriesDto createSeries(UUID teamId, EventSeriesWriteRequest body);

    EventSeriesDto updateSeries(UUID teamId, UUID seriesId, EventSeriesWriteRequest body);

    Map<String, Integer> deleteAllEmptySeries(UUID teamId);

    void deleteSeries(UUID teamId, UUID seriesId);

    EventEntryDto createEventInSeries(UUID teamId, UUID seriesId, EventEntryWriteRequest body);

    EventEntryDto updateEvent(UUID teamId, UUID eventEntryId, EventEntryWriteRequest body);

    void deleteEvent(UUID teamId, UUID eventEntryId);

    int purgeMarkedPastEvents();

    void addParticipant(UUID teamId, UUID eventEntryId, String username);

    void removeParticipant(UUID teamId, UUID eventEntryId, String username);

    EventEntryDto transferEventToAnotherSeries(UUID teamId, UUID eventEntryId, UUID targetSeriesId);
}
