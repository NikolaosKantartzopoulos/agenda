package gr.rtlan.schedule.calendar.dto;

import lombok.Data;

import java.time.Instant;
import java.util.UUID;

/**
 * Series row for GET /calendar/series, including total event count in the series.
 */
@Data
public class EventSeriesListDto {
    private UUID eventSeriesId;
    private UUID teamId;
    private String seriesTitle;
    private Instant createdAt;
    private Instant updatedAt;
    private long eventCount;
}
