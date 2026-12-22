package gr.rtlan.schedule.finances.domain;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(
    name = "treasury_snapshot",
    indexes = {
        @Index(name = "ix_treasury_snapshot_team_date", columnList = "team_id, references_snapshot_date DESC")
    }
)
@EntityListeners(AuditingEntityListener.class)
@NamedEntityGraph(
    name = TreasurySnapshot.GRAPH_WITH_ACCOUNT,
    attributeNodes = @NamedAttributeNode("account")
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TreasurySnapshot {

    public static final String GRAPH_WITH_ACCOUNT = "TreasurySnapshot.withAccount";

    @Id
    @Column(name = "snapshot_id", nullable = false, updatable = false)
    private UUID snapshotId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false, foreignKey = @ForeignKey(name = "fk_treasury_snapshot_team"))
    private AgendaApplicationTeam team;

    @Column(name = "references_snapshot_date", nullable = false)
    private LocalDate referencesSnapshotDate;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "account_id", nullable = false, foreignKey = @ForeignKey(name = "fk_treasury_snapshot_account"))
    private TreasuryAccount account;

    @Column(name = "amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal amount;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
