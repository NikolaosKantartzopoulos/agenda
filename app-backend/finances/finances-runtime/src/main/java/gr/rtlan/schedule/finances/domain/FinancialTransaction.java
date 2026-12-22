package gr.rtlan.schedule.finances.domain;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.NamedAttributeNode;
import jakarta.persistence.NamedEntityGraph;
import jakarta.persistence.NamedSubgraph;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "financial_transactions",
    indexes = {
        @Index(name = "idx_tx_subcategory", columnList = "subcategory_id"),
        @Index(name = "idx_tx_user", columnList = "username"),
        @Index(name = "idx_tx_type", columnList = "type"),
        @Index(name = "idx_tx_budget_entry", columnList = "budget_entry_id")
    },
    schema = "public"
)
@EntityListeners(AuditingEntityListener.class)
@NamedEntityGraph(
    name = FinancialTransaction.GRAPH_DTO_MAPPING,
    attributeNodes = {
        @NamedAttributeNode("team"),
        @NamedAttributeNode(value = "subcategory", subgraph = "subcategory.category"),
        @NamedAttributeNode("budgetEntry"),
        @NamedAttributeNode("user")
    },
    subgraphs = @NamedSubgraph(
        name = "subcategory.category",
        attributeNodes = @NamedAttributeNode("category")
    )
)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class FinancialTransaction {

    public static final String GRAPH_DTO_MAPPING = "FinancialTransaction.dtoMapping";

    @Id
    @Column(name = "transaction_id", nullable = false)
    @EqualsAndHashCode.Include
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private AgendaApplicationTeam team;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subcategory_id", nullable = false)
    private FinancialSubcategory subcategory;

    // Nullable: who made it / actor
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "username")
    private AgendaApplicationUser user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "budget_entry_id", nullable = false) // FK RESTRICT
    private BudgetEntry budgetEntry;

    @Column(name = "amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal amount; // non-negative; sign semantics via 'type'

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 16)
    private EconomicTransactionType type; // INCOME | EXPENSE

    @Column(name = "transaction_date", nullable = false)
    private Instant transactionDate;

    @Column(name = "note")
    private String note;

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
