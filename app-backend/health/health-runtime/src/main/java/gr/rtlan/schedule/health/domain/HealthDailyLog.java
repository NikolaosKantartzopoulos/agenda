package gr.rtlan.schedule.health.domain;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

import gr.rtlan.schedule.health.dto.LoggedFood;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "health_daily_logs")
@EntityListeners(AuditingEntityListener.class)
@Getter
@Setter
@NoArgsConstructor
public class HealthDailyLog {

    @EmbeddedId
    private HealthDailyLogId id;

    @Column(name = "weight", precision = 4, scale = 1)
    private BigDecimal weight;

    @Column(name = "calories_consumed", nullable = false)
    private Integer caloriesConsumed;

    @Column(name = "calories_burned", nullable = false)
    private Integer caloriesBurned = 0;

    @Column(name = "fat_grams", nullable = false, precision = 4, scale = 1)
    private BigDecimal fatGrams;

    @Column(name = "protein_grams", nullable = false, precision = 4, scale = 1)
    private BigDecimal proteinGrams;

    @Column(name = "carbs_grams", nullable = false, precision = 4, scale = 1)
    private BigDecimal carbsGrams;

    @Column(name = "fiber_grams", precision = 4, scale = 1)
    private BigDecimal fiberGrams = BigDecimal.ZERO;

    @Column(name = "avg_speed", precision = 3, scale = 1)
    private BigDecimal avgSpeed;

    @Column(name = "max_speed", precision = 3, scale = 1)
    private BigDecimal maxSpeed;

    @Column(name = "avg_hr")
    private Integer avgHr;

    @Column(name = "max_hr")
    private Integer maxHr;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "hr_zone_z1")
    private Integer hrZoneZ1;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "hr_zone_z2")
    private Integer hrZoneZ2;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "hr_zone_z3")
    private Integer hrZoneZ3;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "hr_zone_z4")
    private Integer hrZoneZ4;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "hr_zone_z5")
    private Integer hrZoneZ5;

    @JdbcTypeCode(SqlTypes.INTERVAL_SECOND)
    @Column(name = "moving_time", columnDefinition = "interval")
    private Duration movingTime;

    @JdbcTypeCode(SqlTypes.INTERVAL_SECOND)
    @Column(name = "total_time", columnDefinition = "interval")
    private Duration totalTime;

    @Column(name = "distance_km", precision = 5, scale = 2)
    private BigDecimal distanceKm;

    @Column(name = "elevation_gain")
    private Integer elevationGain;

    @Column(name = "calories_per_min", precision = 4, scale = 2)
    private BigDecimal caloriesPerMin;

    @Column(name = "route_description")
    private String routeDescription;

    @Column(name = "running_calories_burned", nullable = false)
    private Integer runningCaloriesBurned = 0;

    @Column(name = "running_avg_speed", precision = 3, scale = 1)
    private BigDecimal runningAvgSpeed;

    @Column(name = "running_max_speed", precision = 3, scale = 1)
    private BigDecimal runningMaxSpeed;

    @Column(name = "running_avg_hr")
    private Integer runningAvgHr;

    @Column(name = "running_max_hr")
    private Integer runningMaxHr;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "running_hr_zone_z1")
    private Integer runningHrZoneZ1;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "running_hr_zone_z2")
    private Integer runningHrZoneZ2;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "running_hr_zone_z3")
    private Integer runningHrZoneZ3;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "running_hr_zone_z4")
    private Integer runningHrZoneZ4;

    @JdbcTypeCode(SqlTypes.SMALLINT)
    @Column(name = "running_hr_zone_z5")
    private Integer runningHrZoneZ5;

    @JdbcTypeCode(SqlTypes.INTERVAL_SECOND)
    @Column(name = "running_moving_time", columnDefinition = "interval")
    private Duration runningMovingTime;

    @JdbcTypeCode(SqlTypes.INTERVAL_SECOND)
    @Column(name = "running_total_time", columnDefinition = "interval")
    private Duration runningTotalTime;

    @Column(name = "running_distance_km", precision = 5, scale = 2)
    private BigDecimal runningDistanceKm;

    @Column(name = "running_elevation_gain")
    private Integer runningElevationGain;

    @Column(name = "running_calories_per_min", precision = 4, scale = 2)
    private BigDecimal runningCaloriesPerMin;

    @Column(name = "running_route_description")
    private String runningRouteDescription;

    @Column(name = "diet_description")
    private String dietDescription;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "logged_foods", columnDefinition = "jsonb")
    private List<LoggedFood> loggedFoods;

    @Version
    @Column(name = "version", nullable = false)
    private Long version;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
