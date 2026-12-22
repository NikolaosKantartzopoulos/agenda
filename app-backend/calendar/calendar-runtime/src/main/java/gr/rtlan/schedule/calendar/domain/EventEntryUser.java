package gr.rtlan.schedule.calendar.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "event_entry_users")
@EntityListeners(AuditingEntityListener.class)
@IdClass(EventEntryUserId.class)
@Getter
@Setter
@NoArgsConstructor
public class EventEntryUser {

    public EventEntryUser(UUID eventEntryId, String username) {
        this.eventEntryId = eventEntryId;
        this.username = username;
    }

    @Id
    @Column(name = "event_entry_id", nullable = false)
    private UUID eventEntryId;

    @Id
    @Column(name = "username", nullable = false, length = 32)
    private String username;

    @CreatedDate
    @Column(name = "added_at", nullable = false, updatable = false)
    private Instant addedAt;
}
