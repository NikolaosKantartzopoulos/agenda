package gr.rtlan.schedule.finances.domain;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Entity
@Table(
    name = "financial_subcategories",
    indexes = {
        @Index(name = "idx_fin_subcat_category", columnList = "category_id"),
        @Index(name = "idx_fin_subcat_team", columnList = "team_id")
        // case-insensitive uniqueness (category_id, lower(display_name)) handled by DB index
    },
    schema = "public"
)
@EntityListeners(AuditingEntityListener.class)
@NamedEntityGraph(
    name = FinancialSubcategory.GRAPH_CONTEXT,
    attributeNodes = {
        @NamedAttributeNode("category"),
        @NamedAttributeNode("owner")
    }
)
@NamedEntityGraph(
    name = FinancialSubcategory.GRAPH_OWNED_WITH_TEAM,
    attributeNodes = {
        @NamedAttributeNode("team"),
        @NamedAttributeNode("owner")
    }
)
@NamedEntityGraph(
    name = FinancialSubcategory.GRAPH_LIST,
    attributeNodes = {
        @NamedAttributeNode("team"),
        @NamedAttributeNode("category"),
        @NamedAttributeNode("owner")
    }
)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class FinancialSubcategory {

    public static final String GRAPH_CONTEXT = "FinancialSubcategory.context";
    public static final String GRAPH_OWNED_WITH_TEAM = "FinancialSubcategory.ownedWithTeam";
    public static final String GRAPH_LIST = "FinancialSubcategory.list";

    @Id
    @Column(name = "subcategory_id", nullable = false)
    @EqualsAndHashCode.Include
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private FinancialCategory category;

    // Duplicate column from schema for faster filtering; kept in sync at service layer
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "team_id", nullable = false)
    private AgendaApplicationTeam team;

    @Column(name = "display_name", nullable = false, length = 64)
    private String displayName;

    @Column(name = "hex_color", length = 7)
    private String hexColor;

    // Optional owner user, determines effective color if set
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_username")
    private AgendaApplicationUser owner;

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

    /* Inverse relationships */

    // One subcategory → many budget entries
    @OneToMany(mappedBy = "subcategory", cascade = CascadeType.ALL, orphanRemoval = false)
    private List<BudgetEntry> budgetEntries;

    // One subcategory → many financial transactions
    @OneToMany(mappedBy = "subcategory", cascade = CascadeType.ALL, orphanRemoval = false)
    private List<FinancialTransaction> transactions;
}
