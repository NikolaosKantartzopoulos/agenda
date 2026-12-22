package gr.rtlan.schedule.health.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "health_macro_ranges")
@Getter
@Setter
@NoArgsConstructor
public class HealthMacroRange {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "range_name", nullable = false, length = 50)
    private String rangeName;

    @Column(name = "min_calories", nullable = false)
    private Integer minCalories;

    @Column(name = "max_calories", nullable = false)
    private Integer maxCalories;

    @Column(name = "min_fat", nullable = false)
    private Integer minFat;

    @Column(name = "max_fat", nullable = false)
    private Integer maxFat;

    @Column(name = "min_protein", nullable = false)
    private Integer minProtein;

    @Column(name = "max_protein", nullable = false)
    private Integer maxProtein;

    @Column(name = "min_carbs", nullable = false)
    private Integer minCarbs;

    @Column(name = "max_carbs", nullable = false)
    private Integer maxCarbs;

    @Column(name = "min_fiber", nullable = false)
    private Integer minFiber;

    @Column(name = "max_fiber", nullable = false)
    private Integer maxFiber;
}
