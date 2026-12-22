package gr.rtlan.schedule.finances.repo;

import gr.rtlan.schedule.finances.domain.TreasurySnapshot;
import gr.rtlan.schedule.finances.repo.proj.TreasurySnapshotMatrixRow;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.springframework.data.jpa.repository.EntityGraph.EntityGraphType.FETCH;

public interface TreasurySnapshotRepository extends JpaRepository<TreasurySnapshot, UUID> {

    // Reads (simple)

    // All snapshots of a specific date (for a team)
    @EntityGraph(type = FETCH, value = TreasurySnapshot.GRAPH_WITH_ACCOUNT)
    List<TreasurySnapshot> findAllByTeam_TeamIdAndReferencesSnapshotDateOrderByAccount_DisplayNameAsc(
        UUID teamId, LocalDate date
    );

    // For a given account & date range
    List<TreasurySnapshot> findAllByTeam_TeamIdAndAccount_AccountIdAndReferencesSnapshotDateBetweenOrderByReferencesSnapshotDateAsc(
        UUID teamId, UUID accountId, LocalDate from, LocalDate to
    );

    // multiple accounts, date range
    List<TreasurySnapshot> findAllByTeam_TeamIdAndAccount_AccountIdInAndReferencesSnapshotDateBetweenOrderByReferencesSnapshotDateAsc(
        UUID teamId, Collection<UUID> accountIds, LocalDate from, LocalDate to
    );

    // For a team & date range (all accounts)
    List<TreasurySnapshot> findAllByTeam_TeamIdAndReferencesSnapshotDateBetweenOrderByReferencesSnapshotDateAsc(
        UUID teamId, LocalDate from, LocalDate to
    );

    // Latest snapshot date (team-wide)
    Optional<TreasurySnapshot> findTopByTeam_TeamIdOrderByReferencesSnapshotDateDesc(UUID teamId);

    // Latest snapshot for a particular account
    Optional<TreasurySnapshot> findTopByTeam_TeamIdAndAccount_AccountIdOrderByReferencesSnapshotDateDesc(
        UUID teamId, UUID accountId
    );

    // Reads (matrix for report table)
    // returns flat rows; pivot in service/UI

    @Query(value = """
        select
          s.references_snapshot_date      as referencesSnapshotDate,
          a.account_id                    as accountId,
          a.display_name                  as accountDisplayName,
          a.currency_code                 as currencyCode,
          u.username                      as ownerUsername,
          u.primary_color_hex             as ownerPrimaryColorHex,
          s.amount                        as amount
        from treasury_snapshot s
        join treasury_account a
          on a.account_id = s.account_id
        left join agenda_application_users u
          on u.username = a.owner_username
        where s.team_id = :teamId
          and (:fromDate is null or s.references_snapshot_date >= :fromDate)
          and (:toDate   is null or s.references_snapshot_date <= :toDate)
        order by s.references_snapshot_date asc, a.display_name asc
        """, nativeQuery = true)
    List<TreasurySnapshotMatrixRow> fetchMatrix(
        @Param("teamId") UUID teamId,
        @Param("fromDate") LocalDate fromDate,
        @Param("toDate") LocalDate toDate
    );

    // partial updates

    // Update only amount
    @Modifying
    @Query("""
        update TreasurySnapshot s
           set s.amount = :amount
         where s.snapshotId = :snapshotId
           and s.team.teamId = :teamId
        """)
    int updateAmount(@Param("teamId") UUID teamId,
                     @Param("snapshotId") UUID snapshotId,
                     @Param("amount") BigDecimal amount);

    // Update only reference date
    @Modifying
    @Query("""
        update TreasurySnapshot s
           set s.referencesSnapshotDate = :refDate
         where s.snapshotId = :snapshotId
           and s.team.teamId = :teamId
        """)
    int updateReferenceDate(@Param("teamId") UUID teamId,
                            @Param("snapshotId") UUID snapshotId,
                            @Param("refDate") LocalDate refDate);

    // Update both amount & reference date
    @Modifying
    @Query("""
        update TreasurySnapshot s
           set s.amount = :amount,
               s.referencesSnapshotDate = :refDate
         where s.snapshotId = :snapshotId
           and s.team.teamId = :teamId
        """)
    int updateAmountAndDate(@Param("teamId") UUID teamId,
                            @Param("snapshotId") UUID snapshotId,
                            @Param("amount") BigDecimal amount,
                            @Param("refDate") LocalDate refDate);

    // Deletes

    // delete one snapshot (team-scoped)
    long deleteBySnapshotIdAndTeam_TeamId(UUID snapshotId, UUID teamId);

    // Delete all the lines for a specific reference date (team-scoped)
    long deleteByTeam_TeamIdAndReferencesSnapshotDate(UUID teamId, LocalDate date);

    // delete all snapshots for an account (team-scoped)
    long deleteByTeam_TeamIdAndAccount_AccountId(UUID teamId, UUID accountId);

    Optional<TreasurySnapshot> findByTeam_TeamIdAndAccount_AccountIdAndReferencesSnapshotDate(
        UUID teamId, UUID accountId, LocalDate date
    );

    @Modifying
    @Query(value = """
    INSERT INTO treasury_snapshot
      (snapshot_id, team_id, references_snapshot_date, account_id, amount, created_at)
    VALUES
      (:snapshotId, :teamId, :refDate, :accountId, :amount, now())
    ON CONFLICT (team_id, references_snapshot_date, account_id)
    DO UPDATE SET amount = EXCLUDED.amount
    """, nativeQuery = true)
    int upsertOne(@Param("snapshotId") UUID snapshotId,
                  @Param("teamId") UUID teamId,
                  @Param("refDate") LocalDate refDate,
                  @Param("accountId") UUID accountId,
                  @Param("amount") BigDecimal amount);
}
