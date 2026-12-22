package gr.rtlan.schedule.calendar.repo;

import gr.rtlan.schedule.calendar.domain.EventEntrySeries;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface EventEntrySeriesRepository extends JpaRepository<EventEntrySeries, UUID> {

    List<EventEntrySeries> findByTeamIdOrderByUpdatedAtDesc(UUID teamId);

    @Query("""
        SELECT s FROM EventEntrySeries s
        WHERE s.teamId = :teamId AND LOWER(TRIM(s.seriesTitle)) = 'to do'
        ORDER BY s.updatedAt DESC
        """)
    List<EventEntrySeries> findTodoSeriesByTeamId(@Param("teamId") UUID teamId);
}
