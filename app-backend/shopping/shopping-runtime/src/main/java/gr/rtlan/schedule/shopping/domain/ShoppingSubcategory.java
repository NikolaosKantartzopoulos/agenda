package gr.rtlan.schedule.shopping.domain;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;


@Entity
@Table(
    name = "shopping_subcategory",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_subcat_per_cat",
        columnNames = {"shopping_category_id", "shopping_subcategory_display_name"}
    )
)
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ShoppingSubcategory {

    @Id
    @Column(name = "shopping_subcategory_id", nullable = false)
    private UUID id;

    @Column(name = "shopping_subcategory_display_name", nullable = false)
    private String displayName;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "shopping_category_id", nullable = false,
        foreignKey = @ForeignKey(name = "shopping_subcategory_shopping_category_id_fkey"))
    private ShoppingCategory category;

    @OneToMany(mappedBy = "subcategory", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayName ASC")
    @Builder.Default
    private Set<ShoppingItem> items = new LinkedHashSet<>();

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
