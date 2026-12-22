package gr.rtlan.schedule.calendar.api;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.calendar.dto.CalendarCreateValidation;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import gr.rtlan.schedule.calendar.dto.EventEntryWriteRequest;
import gr.rtlan.schedule.calendar.dto.EventSeriesDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesWriteRequest;
import gr.rtlan.schedule.calendar.cache.EvictCalendarCaches;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/calendar")
@RequiredArgsConstructor
@Validated
@Tag(name = "Calendar · Commands")
public class CalendarCommandRestApi {

    private final CalendarApi calendarApi;

    @EvictCalendarCaches
    @PostMapping("/events")
    @Operation(summary = "Create a calendar event")
    public EventEntryDto createEvent(
        @ActiveTeamId UUID teamId,
        @Validated(CalendarCreateValidation.class) @RequestBody EventEntryWriteRequest body
    ) {
        return calendarApi.createEvent(teamId, body);
    }

    @EvictCalendarCaches
    @PostMapping("/event-series")
    @Operation(summary = "Create an event series")
    public EventSeriesDto createSeries(
        @ActiveTeamId UUID teamId,
        @Validated(CalendarCreateValidation.class) @RequestBody EventSeriesWriteRequest body
    ) {
        return calendarApi.createSeries(teamId, body);
    }

    @EvictCalendarCaches
    @PostMapping("/event-series/{seriesId}/events")
    @Operation(summary = "Create an event in a series")
    public EventEntryDto createEventInSeries(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID seriesId,
        @Validated(CalendarCreateValidation.class) @RequestBody EventEntryWriteRequest body
    ) {
        return calendarApi.createEventInSeries(teamId, seriesId, body);
    }

    @EvictCalendarCaches
    @PostMapping("/events/{eventEntryId}/participants/{username}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Add a participant to an event")
    public void addParticipant(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID eventEntryId,
        @PathVariable String username
    ) {
        calendarApi.addParticipant(teamId, eventEntryId, username);
    }

    @EvictCalendarCaches
    @PatchMapping("/event-series/{seriesId}")
    @Operation(summary = "Update an event series")
    public EventSeriesDto updateSeries(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID seriesId,
        @Valid @RequestBody EventSeriesWriteRequest body
    ) {
        return calendarApi.updateSeries(teamId, seriesId, body);
    }

    @EvictCalendarCaches
    @PatchMapping("/events/{eventEntryId}")
    @Operation(summary = "Update a calendar event")
    public EventEntryDto updateEvent(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID eventEntryId,
        @Valid @RequestBody EventEntryWriteRequest body
    ) {
        return calendarApi.updateEvent(teamId, eventEntryId, body);
    }

    @EvictCalendarCaches
    @PatchMapping("/events/{eventEntryId}/transfer-to-series/{targetSeriesId}")
    @Operation(summary = "Transfer an event to another series")
    public EventEntryDto transferEventToAnotherSeries(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID eventEntryId,
        @PathVariable UUID targetSeriesId
    ) {
        return calendarApi.transferEventToAnotherSeries(teamId, eventEntryId, targetSeriesId);
    }

    @EvictCalendarCaches
    @DeleteMapping("/event-series/empty")
    @Operation(summary = "Delete all empty event series")
    public Map<String, Integer> deleteAllEmptySeries(@ActiveTeamId UUID teamId) {
        return calendarApi.deleteAllEmptySeries(teamId);
    }

    @EvictCalendarCaches
    @DeleteMapping("/event-series/{seriesId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete an event series")
    public void deleteSeries(@ActiveTeamId UUID teamId, @PathVariable UUID seriesId) {
        calendarApi.deleteSeries(teamId, seriesId);
    }

    @EvictCalendarCaches
    @DeleteMapping("/events/{eventEntryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a calendar event")
    public void deleteEvent(@ActiveTeamId UUID teamId, @PathVariable UUID eventEntryId) {
        calendarApi.deleteEvent(teamId, eventEntryId);
    }

    @EvictCalendarCaches
    @DeleteMapping("/events/{eventEntryId}/participants/{username}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Remove a participant from an event")
    public void removeParticipant(
        @ActiveTeamId UUID teamId,
        @PathVariable UUID eventEntryId,
        @PathVariable String username
    ) {
        calendarApi.removeParticipant(teamId, eventEntryId, username);
    }
}
