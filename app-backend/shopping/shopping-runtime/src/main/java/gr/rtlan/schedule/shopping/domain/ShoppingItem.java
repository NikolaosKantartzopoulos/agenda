package gr.rtlan.schedule.shopping.domain;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Getter @Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(
    name = "shopping_item",
    uniqueConstraints = @UniqueConstraint(
        name = "uq_item_per_sub",
        columnNames = {"shopping_subcategory_id", "shopping_item_display_name"}
    )
)
@EntityListeners(AuditingEntityListener.class)
public class ShoppingItem {

    @Id
    @Column(name = "shopping_item_id", nullable = false)
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "shopping_subcategory_id", nullable = false,
        foreignKey = @ForeignKey(name = "shopping_item_shopping_subcategory_id_fkey"))
    private ShoppingSubcategory subcategory;

    @Column(name = "shopping_item_display_name", nullable = false)
    private String displayName;

    @Column(name = "shopping_item_emoji")
    private String emoji;

    @Column(name = "is_selected", nullable = false)
    private boolean selected;

    @Column(name = "times_touched", nullable = false)
    private int timesTouched;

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
