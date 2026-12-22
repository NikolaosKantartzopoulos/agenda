package gr.rtlan.schedule.finances.domain;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
    name = "treasury_account",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "ux_treasury_account_team_name",
            columnNames = {"team_id", "display_name"}
        )
    },
    indexes = {
        @Index(name = "idx_treasury_account_team", columnList = "team_id")
    }
)
@EntityListeners(AuditingEntityListener.class)
@NamedEntityGraph(
    name = TreasuryAccount.GRAPH_LIST,
    attributeNodes = {
        @NamedAttributeNode("team"),
        @NamedAttributeNode("owner")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TreasuryAccount {

    public static final String GRAPH_LIST = "TreasuryAccount.list";

    @Id
    @Column(name = "account_id", nullable = false, updatable = false)
    private UUID accountId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false,
        foreignKey = @ForeignKey(name = "fk_treasury_account_team"))
    private AgendaApplicationTeam team;

    @Column(name = "display_name", nullable = false, length = 64)
    private String displayName;

    @Builder.Default
    @Column(name = "currency_code", length = 3)
    private String currencyCode = "EUR";

    /** Optional link to the user who owns this account (to get color, etc.) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_username",
        foreignKey = @ForeignKey(name = "fk_treasury_account_owner"))
    private AgendaApplicationUser owner;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;
}
