package gr.rtlan.schedule.notes.repo;

import gr.rtlan.schedule.notes.domain.NoteFolder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NoteFolderRepository extends JpaRepository<NoteFolder, UUID> {

    List<NoteFolder> findAllByTeamId(UUID teamId);
    Optional<NoteFolder> findByUuidAndTeamId(UUID uuid, UUID teamId);
    boolean existsByUuidAndTeamId(UUID uuid, UUID teamId);

    Optional<NoteFolder> findFirstByTeamIdAndTitleIgnoreCaseOrderByCreatedAtAsc(UUID teamId, String title);
}
