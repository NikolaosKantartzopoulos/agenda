package gr.rtlan.schedule.finances.domain;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.finances.enums.EconomicTransactionType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.BatchSize;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Entity
@Table(
    name = "financial_categories",
    indexes = {
        @Index(name = "idx_fin_cat_team", columnList = "team_id")
        // case-insensitive uniqueness handled by DB functional index (team_id, lower(display_name))
    },
    schema = "public"
)
@EntityListeners(AuditingEntityListener.class)
@NamedEntityGraph(
    name = FinancialCategory.GRAPH_LIST,
    attributeNodes = @NamedAttributeNode("team")
)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class FinancialCategory {

    public static final String GRAPH_LIST = "FinancialCategory.list";

    @Id
    @Column(name = "category_id", nullable = false)
    @EqualsAndHashCode.Include
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private AgendaApplicationTeam team;

    @Column(name = "display_name", nullable = false, length = 32)
    private String displayName;

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type", nullable = false, length = 16)
    private EconomicTransactionType transactionType; // INCOME | EXPENSE

    @Column(name = "hex_color", length = 7)
    private String hexColor;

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

    /* Inverse relationship to guard deletions */

    // One category → many subcategories
    // No cascading deletes from the entity (DB already has ON DELETE CASCADE, but we
    // want to block deletes in service if subcats exist). Keep orphanRemoval=false.
    @OneToMany(mappedBy = "category", cascade = CascadeType.ALL, orphanRemoval = false)
    @ToString.Exclude
    @BatchSize(size = 50)
    private List<FinancialSubcategory> subcategories;
}
