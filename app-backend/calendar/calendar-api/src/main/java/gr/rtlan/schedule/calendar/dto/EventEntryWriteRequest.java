package gr.rtlan.schedule.calendar.dto;

import java.time.Instant;
import java.util.UUID;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.Data;
import lombok.Getter;
import lombok.Setter;

@Data
public class EventEntryWriteRequest {
    private UUID eventSeriesId;
    @NotBlank(groups = CalendarCreateValidation.class)
    private String eventTitle;
    @NotNull(groups = CalendarCreateValidation.class)
    private Instant eventDateTime;
    private Instant endDateTime;
    private Instant notifyDateTime;
    private String note;
    private String locationLabel;
    private Boolean markedForDeletion;
    /** When true, skip the team email for this save. Omitted or false keeps the normal send. */
    private Boolean suppressTeamEmail;

    // PATCH must distinguish omitted fields from explicit nulls used to clear values.
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean endDateTimePresent;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean notifyDateTimePresent;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean notePresent;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean locationLabelPresent;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean markedForDeletionPresent;

    public void setEndDateTime(Instant endDateTime) {
        this.endDateTime = endDateTime;
        this.endDateTimePresent = true;
    }

    public boolean hasEndDateTime() {
        return endDateTimePresent;
    }

    public void setNotifyDateTime(Instant notifyDateTime) {
        this.notifyDateTime = notifyDateTime;
        this.notifyDateTimePresent = true;
    }

    public boolean hasNotifyDateTime() {
        return notifyDateTimePresent;
    }

    public void setNote(String note) {
        this.note = note;
        this.notePresent = true;
    }

    public boolean hasNote() {
        return notePresent;
    }

    public void setLocationLabel(String locationLabel) {
        this.locationLabel = locationLabel;
        this.locationLabelPresent = true;
    }

    public boolean hasLocationLabel() {
        return locationLabelPresent;
    }

    public void setMarkedForDeletion(Boolean markedForDeletion) {
        this.markedForDeletion = markedForDeletion;
        this.markedForDeletionPresent = true;
    }

    public boolean hasMarkedForDeletion() {
        return markedForDeletionPresent;
    }
}
