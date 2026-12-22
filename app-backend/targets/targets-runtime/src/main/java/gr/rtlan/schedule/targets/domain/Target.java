package gr.rtlan.schedule.targets.domain;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityListeners;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import jakarta.persistence.Version;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import gr.rtlan.schedule.targets.enums.TargetPeriod;
import gr.rtlan.schedule.targets.converter.JsonDateUtils;

@Entity
@Table(name = "targets")
@EntityListeners(AuditingEntityListener.class)
public class Target {

    @Id
    @Column(name = "id", columnDefinition = "uuid")
    private UUID id;

    @Column(name = "team_id", nullable = false, columnDefinition = "uuid")
    private UUID teamId;

    @Column(name = "username")
    private String username;

    @Column(name = "description", nullable = false)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "period", nullable = false, length = 16)
    private TargetPeriod period;

    @Column(name = "emoji", nullable = false)
    private String emoji = "🏆";

    @Column(name = "success_dates", nullable = false)
    private String successDatesJson = "[]";

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @Column(name = "failed_at")
    private LocalDateTime failedAt;

    @Version
    @Column(name = "version", nullable = false)
    private Long version = 0L;

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getTeamId() {
        return teamId;
    }

    public void setTeamId(UUID teamId) {
        this.teamId = teamId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public TargetPeriod getPeriod() {
        return period;
    }

    public void setPeriod(TargetPeriod period) {
        this.period = period;
    }

    public String getEmoji() {
        return emoji;
    }

    public void setEmoji(String emoji) {
        this.emoji = emoji;
    }

    public String getSuccessDatesJson() {
        return successDatesJson;
    }

    public void setSuccessDatesJson(String successDatesJson) {
        this.successDatesJson = successDatesJson;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public LocalDateTime getFailedAt() {
        return failedAt;
    }

    public void setFailedAt(LocalDateTime failedAt) {
        this.failedAt = failedAt;
    }

    public Long getVersion() {
        return version;
    }

    public void setVersion(Long version) {
        this.version = version;
    }

    public boolean isFailed() {
        return failedAt != null;
    }

    @Transient
    public List<LocalDate> getSuccessDates() {
        return JsonDateUtils.parseDates(successDatesJson);
    }

    public void setSuccessDates(List<LocalDate> dates) {
        this.successDatesJson = JsonDateUtils.toJson(dates);
    }
}
