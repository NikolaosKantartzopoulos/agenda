package gr.rtlan.schedule.calendar.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "event_entries")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
public class EventEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "event_entry_id", nullable = false, updatable = false)
    private UUID eventEntryId;

    @Column(name = "event_series_id", nullable = false)
    private UUID eventSeriesId;

    @Column(name = "event_title", nullable = false, length = 128)
    private String eventTitle;

    @Column(name = "event_datetime", nullable = false)
    private Instant eventDateTime;

    @Column(name = "event_end_datetime")
    private Instant endDateTime;

    @Column(name = "notify_datetime")
    private Instant notifyDateTime;

    @Column(name = "note")
    private String note;

    @Column(name = "location_label")
    private String locationLabel;

    @Column(name = "marked_for_deletion", nullable = false)
    private boolean markedForDeletion = false;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Column(name = "version", nullable = false)
    private Long version = 0L;
}
