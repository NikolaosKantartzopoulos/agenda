package gr.rtlan.schedule.calendar.api;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/calendar")
@RequiredArgsConstructor
@Tag(name = "Calendar · Event Query")
public class CalendarEventQueryRestApi {

    private final CalendarApi calendarApi;

    @GetMapping("/events/{eventEntryId}")
    @Operation(summary = "Get a calendar event by id")
    public EventEntryDto getEvent(@ActiveTeamId UUID teamId, @PathVariable UUID eventEntryId) {
        return calendarApi.getEvent(teamId, eventEntryId);
    }
}
