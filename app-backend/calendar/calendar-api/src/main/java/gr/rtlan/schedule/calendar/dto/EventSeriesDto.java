package gr.rtlan.schedule.calendar.dto;

import java.time.Instant;
import java.util.UUID;

import lombok.Data;

@Data
public class EventSeriesDto {
    private UUID eventSeriesId;
    private UUID teamId;
    private String seriesTitle;
    private Instant createdAt;
    private Instant updatedAt;
}
