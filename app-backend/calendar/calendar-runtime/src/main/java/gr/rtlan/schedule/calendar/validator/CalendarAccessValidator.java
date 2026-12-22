package gr.rtlan.schedule.calendar.validator;

import gr.rtlan.schedule.calendar.api.errors.CalendarErrorCode;
import gr.rtlan.schedule.calendar.api.errors.CalendarException;
import gr.rtlan.schedule.calendar.domain.EventEntry;
import gr.rtlan.schedule.calendar.domain.EventEntrySeries;
import gr.rtlan.schedule.calendar.repo.EventEntrySeriesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class CalendarAccessValidator {

    private final EventEntrySeriesRepository seriesRepository;

    public EventEntrySeries requireSeries(UUID seriesId) {
        return seriesRepository.findById(seriesId)
            .orElseThrow(() -> CalendarException.of(CalendarErrorCode.SERIES_NOT_FOUND));
    }

    public EventEntrySeries requireSeriesForTeam(UUID teamId, UUID seriesId) {
        var series = requireSeries(seriesId);
        requireTeamMatch(teamId, series);
        return series;
    }

    public void assertEventBelongsToTeam(UUID teamId, EventEntry event) {
        requireSeriesForTeam(teamId, event.getEventSeriesId());
    }

    public void requireTeamMatch(UUID teamId, EventEntrySeries series) {
        if (!series.getTeamId().equals(teamId)) {
            throw CalendarException.of(CalendarErrorCode.VALIDATION_TEAM_ID_MISMATCH);
        }
    }
}
