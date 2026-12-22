package gr.rtlan.schedule.calendar.service;

import gr.rtlan.schedule.calendar.dto.CalendarHomeTodayResponse;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import gr.rtlan.schedule.calendar.dto.EventEntryWriteRequest;
import gr.rtlan.schedule.calendar.dto.EventSeriesDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesListDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesWriteRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CalendarServiceImpl implements CalendarService {

    private final CalendarQueryService queryService;
    private final CalendarCommandService commandService;

    @Override
    public CalendarHomeTodayResponse getHomeTodayEvents(UUID teamId, String userId, String tz, String includes) {
        return queryService.getHomeTodayEvents(teamId, userId, tz, includes);
    }

    @Override
    public CalendarHomeTodayResponse getHomeEventsForDate(
        UUID teamId,
        String userId,
        String tz,
        LocalDate date,
        String includes
    ) {
        return queryService.getHomeEventsForDate(teamId, userId, tz, date, includes);
    }

    @Override
    public List<EventEntryDto> getDigestEventsInRange(
        UUID teamId,
        String userId,
        String tz,
        LocalDate fromInclusive,
        LocalDate toInclusive
    ) {
        return queryService.getDigestEventsInRange(teamId, userId, tz, fromInclusive, toInclusive);
    }

    @Override
    public List<EventEntryDto> getDigestMidWeekTomorrowEvents(
        UUID teamId,
        String userId,
        String tz,
        LocalDate day,
        Instant modifiedAfter
    ) {
        return queryService.getDigestMidWeekTomorrowEvents(teamId, userId, tz, day, modifiedAfter);
    }

    @Override
    public List<EventEntryDto> getEventsNotifyToday(UUID teamId, String userId, String tz, String includes) {
        return queryService.getEventsNotifyToday(teamId, userId, tz, includes);
    }

    @Override
    public List<EventEntryDto> getEventsToday(UUID teamId, String userId, String tz, String includes) {
        return queryService.getEventsToday(teamId, userId, tz, includes);
    }

    @Override
    public List<EventEntryDto> getEventsByEventTime(UUID teamId, String userId, String pastEntriesParam, String includes) {
        return queryService.getEventsByEventTime(teamId, userId, pastEntriesParam, includes);
    }

    @Override
    public List<EventEntryDto> getEventsByNotifyTime(UUID teamId, String userId, String pastEntriesParam, String includes) {
        return queryService.getEventsByNotifyTime(teamId, userId, pastEntriesParam, includes);
    }

    @Override
    public List<EventSeriesListDto> getSeriesForTeam(UUID teamId, String userId, String pastEntriesParam, String includes) {
        return queryService.getSeriesForTeam(teamId, userId, pastEntriesParam, includes);
    }

    @Override
    public EventEntryDto getEvent(UUID teamId, UUID eventEntryId) {
        return queryService.getEvent(teamId, eventEntryId);
    }

    @Override
    public EventEntryDto createEvent(UUID teamId, EventEntryWriteRequest body) {
        return commandService.createEvent(teamId, body);
    }

    @Override
    public EventSeriesDto createSeries(UUID teamId, EventSeriesWriteRequest body) {
        return commandService.createSeries(teamId, body);
    }

    @Override
    public EventSeriesDto updateSeries(UUID teamId, UUID seriesId, EventSeriesWriteRequest body) {
        return commandService.updateSeries(teamId, seriesId, body);
    }

    @Override
    public Map<String, Integer> deleteAllEmptySeries(UUID teamId) {
        return commandService.deleteAllEmptySeries(teamId);
    }

    @Override
    public void deleteSeries(UUID teamId, UUID seriesId) {
        commandService.deleteSeries(teamId, seriesId);
    }

    @Override
    public EventEntryDto createEventInSeries(UUID teamId, UUID seriesId, EventEntryWriteRequest body) {
        return commandService.createEventInSeries(teamId, seriesId, body);
    }

    @Override
    public EventEntryDto updateEvent(UUID teamId, UUID eventEntryId, EventEntryWriteRequest body) {
        return commandService.updateEvent(teamId, eventEntryId, body);
    }

    @Override
    public void deleteEvent(UUID teamId, UUID eventEntryId) {
        commandService.deleteEvent(teamId, eventEntryId);
    }

    @Override
    public int purgeMarkedPastEvents() {
        return commandService.purgeMarkedPastEvents();
    }

    @Override
    public void addParticipant(UUID teamId, UUID eventEntryId, String username) {
        commandService.addParticipant(teamId, eventEntryId, username);
    }

    @Override
    public void removeParticipant(UUID teamId, UUID eventEntryId, String username) {
        commandService.removeParticipant(teamId, eventEntryId, username);
    }

    @Override
    public EventEntryDto transferEventToAnotherSeries(UUID teamId, UUID eventEntryId, UUID targetSeriesId) {
        return commandService.transferEventToAnotherSeries(teamId, eventEntryId, targetSeriesId);
    }
}
