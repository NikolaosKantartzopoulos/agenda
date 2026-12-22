package gr.rtlan.schedule.health.domain;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import gr.rtlan.schedule.health.dto.DailyNutrientTargetsDto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "health_user_targets")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
public class HealthUserTarget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "team_id", nullable = false)
    private UUID teamId;

    @Column(name = "username", nullable = false, length = 32)
    private String username;

    @Column(name = "maintenance_calories", nullable = false)
    private Integer maintenanceCalories = 2100;

    @Column(name = "target_fiber_grams", nullable = false)
    private Integer targetFiberGrams = 30;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "daily_nutrient_targets", columnDefinition = "jsonb")
    private DailyNutrientTargetsDto dailyNutrients;

    @Column(name = "hr_z1_max_bpm", nullable = false)
    private Integer hrZ1MaxBpm = 114;

    @Column(name = "hr_z2_max_bpm", nullable = false)
    private Integer hrZ2MaxBpm = 134;

    @Column(name = "hr_z3_max_bpm", nullable = false)
    private Integer hrZ3MaxBpm = 159;

    @Column(name = "hr_z4_max_bpm", nullable = false)
    private Integer hrZ4MaxBpm = 185;

    @Column(name = "hr_z5_max_bpm", nullable = false)
    private Integer hrZ5MaxBpm = 220;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
