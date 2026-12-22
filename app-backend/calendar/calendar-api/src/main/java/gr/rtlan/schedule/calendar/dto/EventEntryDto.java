package gr.rtlan.schedule.calendar.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import lombok.Data;

@Data
public class EventEntryDto {
    private UUID eventEntryId;
    private UUID eventSeriesId;
    private String eventTitle;
    private Instant eventDateTime;
    private Instant endDateTime;
    private Instant notifyDateTime;
    private String note;
    private String locationLabel;
    private boolean markedForDeletion;
    private Instant createdAt;
    private Instant updatedAt;

    private List<String> participantUsernames;
}
