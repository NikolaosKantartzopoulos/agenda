package gr.rtlan.schedule.finances.repo.proj;

import java.time.Instant;
import java.util.UUID;

public interface TopOngoingPick {
    UUID getEntryId();
    UUID getSubcategoryId();
    UUID getCategoryId();
    Long getOccurrences();
    Instant getLastUsedDate();
}
