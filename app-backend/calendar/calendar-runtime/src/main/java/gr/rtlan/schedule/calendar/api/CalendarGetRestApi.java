package gr.rtlan.schedule.calendar.api;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.calendar.dto.CalendarHomeTodayResponse;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesListDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/calendar")
@RequiredArgsConstructor
@Tag(name = "Calendar · Query")
public class CalendarGetRestApi {

    private final CalendarApi calendarApi;

    @Cacheable(value = "calendarHomeToday", key = "{#teamId, #userId, #tz, #includes}", cacheManager = "fiveMinuteCacheManager")
    @GetMapping("/events/home-today")
    @Operation(summary = "Get today's events and notify reminders in one request")
    public CalendarHomeTodayResponse getHomeTodayEvents(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "userId", required = false) String userId,
        @RequestParam(name = "tz", required = false) String tz,
        @RequestParam(name = "includes", required = false) String includes
    ) {
        return calendarApi.getHomeTodayEvents(teamId, userId, tz, includes);
    }

    @Cacheable(value = "calendarNotifyToday", key = "{#teamId, #userId, #tz, #includes}", cacheManager = "fiveMinuteCacheManager")
    @GetMapping("/events/notify-today")
    @Operation(summary = "Get events to notify about today")
    public List<EventEntryDto> getEventsNotifyToday(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "userId", required = false) String userId,
        @RequestParam(name = "tz", required = false) String tz,
        @RequestParam(name = "includes", required = false) String includes
    ) {
        return calendarApi.getEventsNotifyToday(teamId, userId, tz, includes);
    }

    @Cacheable(value = "calendarToday", key = "{#teamId, #userId, #tz, #includes}", cacheManager = "fiveMinuteCacheManager")
    @GetMapping("/events/today")
    @Operation(summary = "Get events happening today")
    public List<EventEntryDto> getEventsToday(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "userId", required = false) String userId,
        @RequestParam(name = "tz", required = false) String tz,
        @RequestParam(name = "includes", required = false) String includes
    ) {
        return calendarApi.getEventsToday(teamId, userId, tz, includes);
    }

    @Cacheable(value = "calendarEventsByTime", key = "{#teamId, #userId, #pastEntriesParam, #includes}", cacheManager = "fiveMinuteCacheManager")
    @GetMapping("/events/by-event-time")
    @Operation(summary = "Get events ordered by event time")
    public List<EventEntryDto> getEventsByEventTime(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "userId", required = false) String userId,
        @RequestParam(name = "pastEntries", required = false, defaultValue = "false") String pastEntriesParam,
        @RequestParam(name = "includes", required = false) String includes
    ) {
        return calendarApi.getEventsByEventTime(teamId, userId, pastEntriesParam, includes);
    }

    @Cacheable(value = "calendarEventsByNotify", key = "{#teamId, #userId, #pastEntriesParam, #includes}", cacheManager = "fiveMinuteCacheManager")
    @GetMapping("/events/by-notify-time")
    @Operation(summary = "Get events ordered by notify time")
    public List<EventEntryDto> getEventsByNotifyTime(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "userId", required = false) String userId,
        @RequestParam(name = "pastEntries", required = false, defaultValue = "false") String pastEntriesParam,
        @RequestParam(name = "includes", required = false) String includes
    ) {
        return calendarApi.getEventsByNotifyTime(teamId, userId, pastEntriesParam, includes);
    }

    @Cacheable(value = "calendarSeries", key = "{#teamId, #userId, #pastEntriesParam, #includes}", cacheManager = "fiveMinuteCacheManager")
    @GetMapping("/series")
    @Operation(summary = "Get event series for the active team")
    public List<EventSeriesListDto> getSeriesForTeam(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "userId", required = false) String userId,
        @RequestParam(name = "pastEntries", required = false, defaultValue = "false") String pastEntriesParam,
        @RequestParam(name = "includes", required = false) String includes
    ) {
        return calendarApi.getSeriesForTeam(teamId, userId, pastEntriesParam, includes);
    }
}
