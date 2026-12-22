package gr.rtlan.schedule.health.repo;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import gr.rtlan.schedule.health.domain.FoodEntry;

public interface FoodEntryRepository extends JpaRepository<FoodEntry, UUID> {

    List<FoodEntry> findAllByTeamIdOrderByTitleAsc(UUID teamId);

    Optional<FoodEntry> findByUuidAndTeamId(UUID uuid, UUID teamId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    List<FoodEntry> findAllByTeamIdAndUuidInOrderByUuid(UUID teamId, Collection<UUID> uuids);
}
