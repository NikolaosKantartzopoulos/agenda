package gr.rtlan.schedule.notes.repo;

import gr.rtlan.schedule.notes.domain.NoteEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface NoteEntryRepository extends JpaRepository<NoteEntry, UUID> {

    List<NoteEntry> findAllByTeamId(UUID teamId);
    List<NoteEntry> findAllByTeamIdAndTeamWideVisibility(UUID teamId, boolean teamWideVisibility);
    Optional<NoteEntry> findByUuidAndTeamId(UUID uuid, UUID teamId);
    boolean existsByUuidAndTeamId(UUID uuid, UUID teamId);
    List<NoteEntry> findAllByTeamIdAndFolder_Uuid(UUID teamId, UUID folderUuid);

    @Query("SELECT n FROM NoteEntry n JOIN FETCH n.folder WHERE n.teamId = :teamId")
    List<NoteEntry> findAllByTeamIdFetchFolder(@Param("teamId") UUID teamId);

    @Query("SELECT n FROM NoteEntry n JOIN FETCH n.folder WHERE n.teamId = :teamId AND n.teamWideVisibility = :visibility")
    List<NoteEntry> findAllByTeamIdAndTeamWideVisibilityFetchFolder(
        @Param("teamId") UUID teamId,
        @Param("visibility") boolean visibility
    );

    @Query("SELECT n FROM NoteEntry n JOIN FETCH n.folder WHERE n.uuid = :uuid AND n.teamId = :teamId")
    Optional<NoteEntry> findByUuidAndTeamIdFetchFolder(@Param("uuid") UUID uuid, @Param("teamId") UUID teamId);

    @Query("SELECT n FROM NoteEntry n JOIN FETCH n.folder WHERE n.teamId = :teamId AND n.folder.uuid = :folderUuid")
    List<NoteEntry> findAllByTeamIdAndFolderUuidFetchFolder(
        @Param("teamId") UUID teamId,
        @Param("folderUuid") UUID folderUuid
    );
}
