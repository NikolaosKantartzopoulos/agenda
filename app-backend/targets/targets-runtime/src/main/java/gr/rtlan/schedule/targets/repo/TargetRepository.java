package gr.rtlan.schedule.targets.repo;

import gr.rtlan.schedule.targets.enums.TargetPeriod;
import gr.rtlan.schedule.targets.domain.Target;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface TargetRepository extends JpaRepository<Target, UUID> {

    List<Target> findByTeamIdAndUsername(UUID teamId, String username);

    List<Target> findByTeamIdAndUsernameAndFailedAtIsNull(UUID teamId, String username);

    List<Target> findByTeamIdAndUsernameAndPeriod(UUID teamId, String username, TargetPeriod period);

    List<Target> findByTeamIdAndUsernameAndPeriodAndFailedAtIsNull(
        UUID teamId,
        String username,
        TargetPeriod period
    );

    List<Target> findByTeamIdAndUsernameAndPeriodAndFailedAtIsNotNull(
        UUID teamId,
        String username,
        TargetPeriod period
    );

    Optional<Target> findByIdAndTeamIdAndUsername(UUID id, UUID teamId, String username);
}
