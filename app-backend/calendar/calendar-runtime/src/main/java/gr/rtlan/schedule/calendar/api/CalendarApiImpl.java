package gr.rtlan.schedule.calendar.api;

import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import gr.rtlan.schedule.calendar.dto.CalendarHomeTodayResponse;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import gr.rtlan.schedule.calendar.dto.EventEntryWriteRequest;
import gr.rtlan.schedule.calendar.dto.EventSeriesDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesListDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesWriteRequest;
import gr.rtlan.schedule.calendar.service.CalendarService;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class CalendarApiImpl implements CalendarApi {

    private final CalendarService calendarService;

    @Override
    public CalendarHomeTodayResponse getHomeTodayEvents(UUID teamId, String userId, String tz, String includes) {
        return calendarService.getHomeTodayEvents(teamId, userId, tz, includes);
    }

    @Override
    public CalendarHomeTodayResponse getHomeEventsForDate(
        UUID teamId,
        String userId,
        String tz,
        LocalDate date,
        String includes
    ) {
        return calendarService.getHomeEventsForDate(teamId, userId, tz, date, includes);
    }

    @Override
    public List<EventEntryDto> getDigestEventsInRange(
        UUID teamId,
        String userId,
        String tz,
        LocalDate fromInclusive,
        LocalDate toInclusive
    ) {
        return calendarService.getDigestEventsInRange(teamId, userId, tz, fromInclusive, toInclusive);
    }

    @Override
    public List<EventEntryDto> getDigestMidWeekTomorrowEvents(
        UUID teamId,
        String userId,
        String tz,
        LocalDate day,
        Instant modifiedAfter
    ) {
        return calendarService.getDigestMidWeekTomorrowEvents(teamId, userId, tz, day, modifiedAfter);
    }

    @Override
    public List<EventEntryDto> getEventsNotifyToday(UUID teamId, String userId, String tz, String includes) {
        return calendarService.getEventsNotifyToday(teamId, userId, tz, includes);
    }

    @Override
    public List<EventEntryDto> getEventsToday(UUID teamId, String userId, String tz, String includes) {
        return calendarService.getEventsToday(teamId, userId, tz, includes);
    }

    @Override
    public List<EventEntryDto> getEventsByEventTime(UUID teamId, String userId, String pastEntriesParam, String includes) {
        return calendarService.getEventsByEventTime(teamId, userId, pastEntriesParam, includes);
    }

    @Override
    public List<EventEntryDto> getEventsByNotifyTime(UUID teamId, String userId, String pastEntriesParam, String includes) {
        return calendarService.getEventsByNotifyTime(teamId, userId, pastEntriesParam, includes);
    }

    @Override
    public List<EventSeriesListDto> getSeriesForTeam(UUID teamId, String userId, String pastEntriesParam, String includes) {
        return calendarService.getSeriesForTeam(teamId, userId, pastEntriesParam, includes);
    }

    @Override
    public EventEntryDto getEvent(UUID teamId, UUID eventEntryId) {
        return calendarService.getEvent(teamId, eventEntryId);
    }

    @Override
    public EventEntryDto createEvent(UUID teamId, EventEntryWriteRequest body) {
        return calendarService.createEvent(teamId, body);
    }

    @Override
    public EventSeriesDto createSeries(UUID teamId, EventSeriesWriteRequest body) {
        return calendarService.createSeries(teamId, body);
    }

    @Override
    public EventSeriesDto updateSeries(UUID teamId, UUID seriesId, EventSeriesWriteRequest body) {
        return calendarService.updateSeries(teamId, seriesId, body);
    }

    @Override
    public Map<String, Integer> deleteAllEmptySeries(UUID teamId) {
        return calendarService.deleteAllEmptySeries(teamId);
    }

    @Override
    public void deleteSeries(UUID teamId, UUID seriesId) {
        calendarService.deleteSeries(teamId, seriesId);
    }

    @Override
    public EventEntryDto createEventInSeries(UUID teamId, UUID seriesId, EventEntryWriteRequest body) {
        return calendarService.createEventInSeries(teamId, seriesId, body);
    }

    @Override
    public EventEntryDto updateEvent(UUID teamId, UUID eventEntryId, EventEntryWriteRequest body) {
        return calendarService.updateEvent(teamId, eventEntryId, body);
    }

    @Override
    public void deleteEvent(UUID teamId, UUID eventEntryId) {
        calendarService.deleteEvent(teamId, eventEntryId);
    }

    @Override
    public int purgeMarkedPastEvents() {
        return calendarService.purgeMarkedPastEvents();
    }

    @Override
    public void addParticipant(UUID teamId, UUID eventEntryId, String username) {
        calendarService.addParticipant(teamId, eventEntryId, username);
    }

    @Override
    public void removeParticipant(UUID teamId, UUID eventEntryId, String username) {
        calendarService.removeParticipant(teamId, eventEntryId, username);
    }

    @Override
    public EventEntryDto transferEventToAnotherSeries(UUID teamId, UUID eventEntryId, UUID targetSeriesId) {
        return calendarService.transferEventToAnotherSeries(teamId, eventEntryId, targetSeriesId);
    }
}
