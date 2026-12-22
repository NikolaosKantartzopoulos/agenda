package gr.rtlan.schedule.auth.repository;

import java.util.Optional;
import java.util.UUID;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AgendaApplicationTeamRepository extends JpaRepository<AgendaApplicationTeam, UUID> {
    Optional<AgendaApplicationTeam> findByTeamNameIgnoreCase(String teamName);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM AgendaApplicationTeam t WHERE t.teamId = :teamId")
    Optional<AgendaApplicationTeam> findByTeamIdForUpdate(@Param("teamId") UUID teamId);
}
