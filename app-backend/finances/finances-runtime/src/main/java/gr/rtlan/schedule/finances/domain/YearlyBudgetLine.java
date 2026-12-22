package gr.rtlan.schedule.finances.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.UuidGenerator;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
    name = "financial_yearly_budget_lines",
    schema = "public",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uq_yearly_budget_line",
            columnNames = {"yearly_budget_id", "budget_entry_id"}
        )
    }
)
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class YearlyBudgetLine {

    @Id
    @UuidGenerator
    @EqualsAndHashCode.Include
    @Column(name = "yearly_budget_line_id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "yearly_budget_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_yearly_budget_lines_header")
    )
    private YearlyBudget yearlyBudget;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
        name = "budget_entry_id",
        nullable = false,
        foreignKey = @ForeignKey(name = "fk_yearly_budget_lines_budget_entry")
    )
    private BudgetEntry budgetEntry;

    @Column(name = "amount_planned", nullable = false, precision = 12, scale = 2)
    private BigDecimal amountPlanned;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
