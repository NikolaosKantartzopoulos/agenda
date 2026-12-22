package gr.rtlan.schedule.health.repo;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import gr.rtlan.schedule.health.domain.HealthDailyLog;
import gr.rtlan.schedule.health.domain.HealthDailyLogId;

public interface HealthDailyLogRepository extends JpaRepository<HealthDailyLog, HealthDailyLogId> {

    Optional<HealthDailyLog> findByIdTeamIdAndIdUsernameAndIdLogDate(UUID teamId, String username, LocalDate logDate);

    List<HealthDailyLog> findByIdTeamIdAndIdUsernameAndIdLogDateBetweenOrderByIdLogDateAsc(
        UUID teamId,
        String username,
        LocalDate from,
        LocalDate to
    );

    boolean existsByIdTeamIdAndIdUsernameAndIdLogDate(UUID teamId, String username, LocalDate logDate);
}
