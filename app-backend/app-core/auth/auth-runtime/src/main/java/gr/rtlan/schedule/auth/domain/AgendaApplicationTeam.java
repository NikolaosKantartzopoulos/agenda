package gr.rtlan.schedule.auth.domain;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.*;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "agenda_application_teams")
@EntityListeners(AuditingEntityListener.class)
@Data
@NoArgsConstructor
public class AgendaApplicationTeam {

    @Id
    @Column(name = "team_id", nullable = false)
    private UUID teamId;

    @Column(name = "team_name", length = 32, nullable = false)
    private String teamName;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
