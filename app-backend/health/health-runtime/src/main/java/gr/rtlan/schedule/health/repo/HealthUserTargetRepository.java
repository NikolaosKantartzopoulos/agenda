package gr.rtlan.schedule.health.repo;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import gr.rtlan.schedule.health.domain.HealthUserTarget;

public interface HealthUserTargetRepository extends JpaRepository<HealthUserTarget, Long> {

    Optional<HealthUserTarget> findByTeamIdAndUsernameAndActiveTrue(UUID teamId, String username);

    Optional<HealthUserTarget> findByTeamIdAndUsername(UUID teamId, String username);
}
