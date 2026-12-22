package gr.rtlan.schedule.finances.repo;

import gr.rtlan.schedule.auth.domain.AgendaApplicationTeam;
import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.domain.BudgetEntry;
import gr.rtlan.schedule.finances.repo.proj.BudgetEntrySubcategoryUser;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.springframework.data.jpa.repository.EntityGraph.EntityGraphType.FETCH;

public interface BudgetEntryRepository extends JpaRepository<BudgetEntry, UUID> {

    // Uniqueness lookups
    Optional<BudgetEntry> findByTeam_TeamIdAndSubcategory_IdAndUserIsNull(
        UUID teamId, UUID subcategoryId
    );

    Optional<BudgetEntry> findByTeam_TeamIdAndSubcategory_IdAndUser_Username(
        UUID teamId, UUID subcategoryId, String username
    );

    // Fetching lists
    @EntityGraph(type = FETCH, value = BudgetEntry.GRAPH_LIST)
    List<BudgetEntry> findAllByTeam_TeamIdOrderBySubcategory_DisplayNameAsc(UUID teamId);

    List<BudgetEntry> findAllByTeam_TeamIdAndSubcategory_IdOrderByUser_UsernameAsc(
        UUID teamId, UUID subcategoryId
    );

    List<BudgetEntry> findAllByTeam_TeamId(UUID teamId);

    @EntityGraph(type = FETCH, value = BudgetEntry.GRAPH_CONTEXT)
    @Query("SELECT be FROM BudgetEntry be WHERE be.team.teamId = :teamId")
    List<BudgetEntry> findContextBundleByTeamId(@Param("teamId") UUID teamId);

    @Query("""
        SELECT be.subcategory.id AS subcategoryId, be.user.username AS username
        FROM BudgetEntry be
        WHERE be.team.teamId = :teamId AND be.user IS NOT NULL
        """)
    List<BudgetEntrySubcategoryUser> findSubcategoryUserPairsByTeam(@Param("teamId") UUID teamId);

    // Same but via entity
    List<BudgetEntry> findAllByTeam(AgendaApplicationTeam team);

    @Query("select be.id from BudgetEntry be where be.subcategory.id = :subcategoryId")
    List<UUID> findIdsBySubcategory_Id(@Param("subcategoryId") UUID subcategoryId);

    /** Hard blocker for subcategory delete: how many entries use this subcategory? */
    long countBySubcategory_Id(UUID subcategoryId);

    /** For nicer error meta: which entries are blocking? */
    @Query("select be.id from BudgetEntry be where be.subcategory.id = :subcategoryId")
    List<UUID> findIdsBySubcategory(@Param("subcategoryId") UUID subcategoryId);

    boolean existsByTeam_TeamIdAndSubcategory_IdAndUserIsNullAndIdNot(UUID teamId, UUID subcategoryId, UUID excludeId);
    boolean existsByTeam_TeamIdAndSubcategory_IdAndUser_UsernameAndIdNot(UUID teamId, UUID subcategoryId, String username, UUID excludeId);

    @Query("""
        select case when count(be) > 0 then true else false end
        from BudgetEntry be
        where be.team.teamId = :teamId
          and be.subcategory.id = :subcategoryId
          and (:excludeId is null or be.id <> :excludeId)
        """)
    boolean existsByTeamAndSubcategoryExcluding(
        @Param("teamId") UUID teamId,
        @Param("subcategoryId") UUID subcategoryId,
        @Param("excludeId") UUID excludeId
    );

    @Query("""
        select be.id as budgetEntryId, sub.id as subcategoryId, u.username as username
        from BudgetEntry be
        left join be.user u
        join be.subcategory sub
        where be.team.teamId = :teamId
          and be.frequency = :freq
    """)
    List<gr.rtlan.schedule.finances.repo.proj.BudgetEntryFrequencyRow> findByTeamAndFrequency(
        @Param("teamId") UUID teamId,
        @Param("freq") TransactionFrequency freq
    );

    @Query("""
        select
          coalesce(u.username, null) as username,
          c.id as categoryId,
          c.displayName as categoryName,
          s.id as subcategoryId,
          s.displayName as subcategoryName,
          be.expectedAnnualAmount as annual,
          c.transactionType as categoryType
        from BudgetEntry be
          join be.team team
          join be.subcategory s
          join s.category c
          left join be.user u
        where team.id = :teamId
          and be.frequency = gr.rtlan.schedule.finances.enums.TransactionFrequency.PER_YEAR
    """)
    List<gr.rtlan.schedule.finances.repo.proj.PerYearBudgetEntryRow> findPerYearForTeam(@Param("teamId") UUID teamId);

    @Query("""
    select
      be.user.username as username,
      c.id        as categoryId,
      c.displayName as categoryName,
      s.id        as subcategoryId,
      s.displayName as subcategoryName,
      be.expectedAnnualAmount as annual,
      c.transactionType as categoryType
    from BudgetEntry be
      join be.subcategory s
      join s.category c
      join c.team team
    where team.teamId = :teamId
      and be.frequency = gr.rtlan.schedule.finances.enums.TransactionFrequency.PER_YEAR
      and be.user.username = :targetUsername
  """)
    List<gr.rtlan.schedule.finances.repo.proj.PerYearBudgetEntryRow> findPerYearForTeamAndUser(
        @Param("teamId") UUID teamId,
        @Param("targetUsername") String targetUsername
    );
}
