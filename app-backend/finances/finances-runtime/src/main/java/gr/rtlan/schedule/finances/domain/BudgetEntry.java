
package gr.rtlan.schedule.finances.domain;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;

import jakarta.persistence.*;

import lombok.*;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
    name = "financial_budget_entries",
    indexes = {
        @Index(name = "idx_budget_user", columnList = "username")
    },
    schema = "public"
)
@EntityListeners(AuditingEntityListener.class)
@NamedEntityGraph(
    name = BudgetEntry.GRAPH_CONTEXT,
    attributeNodes = {
        @NamedAttributeNode(value = "subcategory", subgraph = "subcategory.category"),
        @NamedAttributeNode("user")
    },
    subgraphs = @NamedSubgraph(
        name = "subcategory.category",
        attributeNodes = @NamedAttributeNode("category")
    )
)
@NamedEntityGraph(
    name = BudgetEntry.GRAPH_LIST,
    attributeNodes = {
        @NamedAttributeNode("team"),
        @NamedAttributeNode("subcategory"),
        @NamedAttributeNode("user")
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class BudgetEntry {

    public static final String GRAPH_CONTEXT = "BudgetEntry.context";
    public static final String GRAPH_LIST = "BudgetEntry.list";

    @Id
    @Column(name = "budget_entry_id", nullable = false)
    @EqualsAndHashCode.Include
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private AgendaApplicationTeam team;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subcategory_id", nullable = false)
    private FinancialSubcategory subcategory;

    // Nullable: team-level budget when null
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "username")
    private AgendaApplicationUser user;

    @Column(name = "expected_annual_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal expectedAnnualAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "frequency", nullable = false, length = 16)
    private TransactionFrequency frequency; // PER_YEAR | ONGOING | ONE_OFF

    @Column(name = "notes")
    private String notes;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Version
    @Builder.Default
    @Column(name = "version", nullable = false)
    private Long version = 0L;
}
