package gr.rtlan.schedule.calendar.repo;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import gr.rtlan.schedule.calendar.domain.EventEntryUser;
import gr.rtlan.schedule.calendar.domain.EventEntryUserId;

public interface EventEntryUserRepository extends JpaRepository<EventEntryUser, EventEntryUserId> {

    List<EventEntryUser> findByEventEntryId(UUID eventEntryId);

    // Batch fetch participants for multiple events
    List<EventEntryUser> findByEventEntryIdIn(Collection<UUID> eventEntryIds);

    List<EventEntryUser> findByUsername(String username);

    void deleteByEventEntryId(UUID eventEntryId);

    List<EventEntryUser> findAllByEventEntryId(UUID eventEntryId);
}
