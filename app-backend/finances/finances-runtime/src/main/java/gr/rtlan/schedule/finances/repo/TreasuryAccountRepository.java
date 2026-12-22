package gr.rtlan.schedule.finances.repo;

import gr.rtlan.schedule.finances.domain.TreasuryAccount;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.springframework.data.jpa.repository.EntityGraph.EntityGraphType.FETCH;

public interface TreasuryAccountRepository extends JpaRepository<TreasuryAccount, UUID> {

    // List accounts for a team (A–Z)
    @EntityGraph(type = FETCH, value = TreasuryAccount.GRAPH_LIST)
    List<TreasuryAccount> findAllByTeam_TeamIdOrderByDisplayNameAsc(UUID teamId);

    // Uniqueness guard for create/rename
    boolean existsByTeam_TeamIdAndDisplayNameIgnoreCase(UUID teamId, String displayName);

    Optional<TreasuryAccount> findByTeam_TeamIdAndDisplayNameIgnoreCase(UUID teamId, String displayName);

    // Safe delete (FK on snapshots is ON DELETE CASCADE; this ensures team scoping)
    long deleteByAccountIdAndTeam_TeamId(UUID accountId, UUID teamId);

    // PATCH rename
    @Modifying
    @Query("""
        update TreasuryAccount a
           set a.displayName = :displayName
         where a.accountId = :accountId
           and a.team.teamId = :teamId
        """)
    int patchRename(@Param("teamId") UUID teamId,
                    @Param("accountId") UUID accountId,
                    @Param("displayName") String displayName);
}
