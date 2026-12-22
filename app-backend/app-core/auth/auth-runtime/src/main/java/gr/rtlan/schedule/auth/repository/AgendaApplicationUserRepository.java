package gr.rtlan.schedule.auth.repository;

import java.util.Optional;
import java.util.List;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import java.util.UUID;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;

import static org.springframework.data.jpa.repository.EntityGraph.EntityGraphType.FETCH;

public interface AgendaApplicationUserRepository extends JpaRepository<AgendaApplicationUser, String> {

    List<AgendaApplicationUser> findByDailyEventsEmailEnabledTrueAndDailyEventsEmailHour(int hour);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from AgendaApplicationUser u where u.username = :username")
    Optional<AgendaApplicationUser> lockForDailyEventsEmail(@Param("username") String username);

    List<AgendaApplicationUser> findByWeeklyAgendaEmailEnabledTrue();

    List<AgendaApplicationUser> findByTomorrowUpdatesEmailEnabledTrue();

    Optional<AgendaApplicationUser> findByUsername(String username);

    @EntityGraph(type = FETCH, value = AgendaApplicationUser.GRAPH_WITH_ACTIVE_TEAM)
    Optional<AgendaApplicationUser> findWithActiveTeamByUsername(String username);

    Optional<AgendaApplicationUser> findByEmail(String email);

    @Modifying
    @Transactional
    @Query("""
        update AgendaApplicationUser u
        set u.currentlyActiveTeam = null
        where u.currentlyActiveTeam.teamId = :teamId
    """)
    int clearActiveTeamForTeam(@Param("teamId") UUID teamId);
}
