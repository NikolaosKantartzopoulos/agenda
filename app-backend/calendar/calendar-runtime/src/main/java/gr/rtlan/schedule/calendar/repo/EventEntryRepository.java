package gr.rtlan.schedule.calendar.repo;

import gr.rtlan.schedule.calendar.domain.EventEntry;
import gr.rtlan.schedule.calendar.repo.proj.EventSeriesEventCount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface EventEntryRepository extends JpaRepository<EventEntry, UUID> {

    List<EventEntry> findByEventSeriesIdOrderByEventDateTimeAsc(UUID eventSeriesId);

    List<EventEntry> findByEventSeriesIdIn(Collection<UUID> seriesIds);

    long countByEventSeriesId(UUID eventSeriesId);

    List<EventEntry> findByEventSeriesIdInAndEventDateTimeGreaterThanEqualAndEventDateTimeLessThan(
        Collection<UUID> seriesIds,
        Instant from,
        Instant to
    );

    List<EventEntry> findByEventSeriesIdInAndNotifyDateTimeIsNotNullAndNotifyDateTimeGreaterThanEqualAndNotifyDateTimeLessThan(
        Collection<UUID> seriesIds,
        Instant from,
        Instant to
    );

    @Query("""
        SELECT e FROM EventEntry e
        WHERE e.eventSeriesId IN :seriesIds
        AND (
            (e.eventDateTime >= :startOfDay AND e.eventDateTime < :endOfDay)
            OR (e.notifyDateTime IS NOT NULL AND e.notifyDateTime >= :startOfDay AND e.notifyDateTime < :endOfDay)
        )
        """)
    List<EventEntry> findHomeTodayCandidates(
        @Param("seriesIds") Collection<UUID> seriesIds,
        @Param("startOfDay") Instant startOfDay,
        @Param("endOfDay") Instant endOfDay
    );

    List<EventEntry> findByEventSeriesIdInAndEventDateTimeGreaterThanEqual(
        Collection<UUID> seriesIds,
        Instant from
    );

    List<EventEntry> findByEventSeriesIdInAndEventDateTimeLessThan(
        Collection<UUID> seriesIds,
        Instant to
    );

    @Query("""
        SELECT e.eventSeriesId AS eventSeriesId, COUNT(e) AS eventCount
        FROM EventEntry e
        WHERE e.eventSeriesId IN :seriesIds
        GROUP BY e.eventSeriesId
        """)
    List<EventSeriesEventCount> countGroupedByEventSeriesId(@Param("seriesIds") Collection<UUID> seriesIds);

    List<EventEntry> findByEventDateTimeBetweenOrderByEventDateTimeAsc(
        OffsetDateTime from,
        OffsetDateTime to
    );

    @Query("SELECT e FROM EventEntry e WHERE e.notifyDateTime < :now AND e.eventDateTime > :now")
    List<EventEntry> findEventsForNotificationRollover(@Param("now") Instant now);

    @Query("""
        SELECT e FROM EventEntry e
        WHERE e.eventSeriesId IN :seriesIds
        AND e.eventDateTime >= :from
        AND e.eventDateTime < :toExclusive
        AND e.updatedAt > :modifiedAfter
        ORDER BY e.eventDateTime ASC
        """)
    List<EventEntry> findDigestMidWeekTomorrowCandidates(
        @Param("seriesIds") Collection<UUID> seriesIds,
        @Param("from") Instant from,
        @Param("toExclusive") Instant toExclusive,
        @Param("modifiedAfter") Instant modifiedAfter
    );

    @Modifying(clearAutomatically = true)
    @Query("""
        DELETE FROM EventEntry e
        WHERE e.markedForDeletion = true
        AND e.eventDateTime < :now
        """)
    int deleteMarkedPastEvents(@Param("now") Instant now);
}
