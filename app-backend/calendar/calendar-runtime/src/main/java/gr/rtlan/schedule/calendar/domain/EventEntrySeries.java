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
@Table(name = "event_entry_series")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
public class EventEntrySeries {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "event_series_id", nullable = false, updatable = false)
    private UUID eventSeriesId;

    @Column(name = "team_id", nullable = false)
    private UUID teamId;

    @Column(name = "series_title", nullable = false, length = 128)
    private String seriesTitle;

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
