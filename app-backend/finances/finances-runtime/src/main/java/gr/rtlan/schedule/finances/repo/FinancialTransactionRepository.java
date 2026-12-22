package gr.rtlan.schedule.finances.repo;

import gr.rtlan.schedule.finances.enums.TransactionFrequency;
import gr.rtlan.schedule.finances.domain.FinancialTransaction;
import gr.rtlan.schedule.finances.repo.proj.TopOngoingPick;
import gr.rtlan.schedule.finances.repo.proj.UserCatSubcatSum;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.springframework.data.jpa.repository.EntityGraph.EntityGraphType.FETCH;

public interface FinancialTransactionRepository
    extends JpaRepository<FinancialTransaction, UUID>,
    JpaSpecificationExecutor<FinancialTransaction> {

    @EntityGraph(type = FETCH, value = FinancialTransaction.GRAPH_DTO_MAPPING)
    List<FinancialTransaction> findByTeam_TeamIdAndBudgetEntry_Frequency(
        UUID teamId,
        TransactionFrequency frequency,
        Pageable pageable
    );

    @Override
    @EntityGraph(type = FETCH, value = FinancialTransaction.GRAPH_DTO_MAPPING)
    List<FinancialTransaction> findAll(Specification<FinancialTransaction> spec, Sort sort);

    @Query("""
           select count(tx) from FinancialTransaction tx
           where tx.subcategory.category.id = :categoryId
           """)
    long countByCategory(@Param("categoryId") UUID categoryId);

    @Query("""
           select count(tx) from FinancialTransaction tx
           where tx.subcategory.id = :subcategoryId
           """)
    long countBySubcategory(@Param("subcategoryId") UUID subcategoryId);

    @Query("""
           select count(tx) from FinancialTransaction tx
           where tx.budgetEntry.id = :budgetEntryId
           """)
    long countByBudgetEntry(@Param("budgetEntryId") UUID budgetEntryId);

    @Query("""
           select tx.id from FinancialTransaction tx
           where tx.subcategory.category.id = :categoryId
           """)
    List<UUID> findIdsByCategory(@Param("categoryId") UUID categoryId);

    @Query("""
           select tx.id from FinancialTransaction tx
           where tx.subcategory.id = :subcategoryId
           """)
    List<UUID> findIdsBySubcategory(@Param("subcategoryId") UUID subcategoryId);

    @Query("""
           select tx.id from FinancialTransaction tx
           where tx.budgetEntry.id = :budgetEntryId
           """)
    List<UUID> findIdsByBudgetEntry(@Param("budgetEntryId") UUID budgetEntryId);

    @Query("""
       select distinct tx.subcategory.id
       from FinancialTransaction tx
       where tx.subcategory.category.id = :categoryId
       """)
    List<UUID> findSubcategoryIdsWithTransactionsByCategory(@Param("categoryId") UUID categoryId);

    @Query("""
       select count(tx)
       from FinancialTransaction tx
       where tx.budgetEntry.id = :budgetEntryId
       """)
    long countByBudgetEntryId(@Param("budgetEntryId") UUID budgetEntryId);

    @Query("""
       select tx.id
       from FinancialTransaction tx
       where tx.budgetEntry.id = :budgetEntryId
       """)
    List<UUID> findIdsByBudgetEntryId(@Param("budgetEntryId") UUID budgetEntryId);

    @Query("""
    select ft from FinancialTransaction ft
      join fetch ft.subcategory sc
      join fetch sc.category c
    where ft.team.teamId = :teamId
      and ft.transactionDate >= :start and ft.transactionDate < :end
    """)
    List<FinancialTransaction> findByTeamAndDateBetweenFetchSubcategoryCategory(
        @Param("teamId") UUID teamId,
        @Param("start") Instant start,
        @Param("end") Instant end
    );

    // All owners (no filter) — you already use this signature
    @Query("""
    select
      be.user.username           as ownerUsername,
      c.id                  as categoryId,
      c.displayName         as categoryName,
      s.id                  as subcategoryId,
      s.displayName         as subcategoryName,
      sum(t.amount)         as total
    from FinancialTransaction t
      join t.team team
      join t.subcategory s
      join s.category c
      join t.budgetEntry be
    where team.teamId = :teamId
      and t.type = gr.rtlan.schedule.finances.enums.EconomicTransactionType.EXPENSE
      and t.transactionDate >= :from
      and t.transactionDate < :to
    group by be.user.username, c.id, c.displayName, s.id, s.displayName
  """)
    List<UserCatSubcatSum> sumExpensesByOwnerCatSubcat(
        @Param("teamId") UUID teamId,
        @Param("from") Instant from,
        @Param("to") Instant to
    );

    // Per single user (entry owner)
    @Query("""
    select
      be.user.username           as ownerUsername,
      c.id                  as categoryId,
      c.displayName         as categoryName,
      s.id                  as subcategoryId,
      s.displayName         as subcategoryName,
      sum(t.amount)         as total
    from FinancialTransaction t
      join t.team team
      join t.subcategory s
      join s.category c
      join t.budgetEntry be
    where team.teamId = :teamId
      and t.type = gr.rtlan.schedule.finances.enums.EconomicTransactionType.EXPENSE
      and t.transactionDate >= :from
      and t.transactionDate < :to
      and be.user.username = :targetUsername
    group by be.user.username, c.id, c.displayName, s.id, s.displayName
  """)
    List<UserCatSubcatSum> sumExpensesByOwnerCatSubcatForUser(
        @Param("teamId") UUID teamId,
        @Param("from") Instant from,
        @Param("to") Instant to,
        @Param("targetUsername") String targetUsername
    );

    @Query("""
        select t.id
        from FinancialTransaction t
        where t.team.teamId = :teamId
          and t.budgetEntry.frequency = :freq
          and t.id in :ids
    """)
    List<UUID> findDeletableIds(
        @Param("teamId") UUID teamId,
        @Param("freq") TransactionFrequency freq,
        @Param("ids") List<UUID> ids
    );

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
        delete from FinancialTransaction t
        where t.team.teamId = :teamId
          and t.budgetEntry.frequency = :freq
          and t.id in :ids
    """)
    int bulkDeleteByTeamAndFreqAndIdIn(
        @Param("teamId") UUID teamId,
        @Param("freq") TransactionFrequency freq,
        @Param("ids") List<UUID> ids
    );

    @Query("""
  select
    be.id as entryId,
    s.id  as subcategoryId,
    c.id  as categoryId,
    count(t) as occurrences,
    max(t.transactionDate) as lastUsedDate
  from FinancialTransaction t
    join t.team team
    join t.subcategory s
    join s.category c
    join t.budgetEntry be
  where team.teamId = :teamId
    and t.transactionDate >= :from
    and t.transactionDate <  :to
    and be.frequency = gr.rtlan.schedule.finances.enums.TransactionFrequency.ONGOING
  group by be.id, s.id, c.id
  order by occurrences desc, lastUsedDate desc
""")
    List<TopOngoingPick> findTopOngoingPicksLastMonth(
        @Param("teamId") UUID teamId,
        @Param("from") Instant from,
        @Param("to") Instant to,
        Pageable pageable
    );

    @Query("""
    select ft from FinancialTransaction ft
      join fetch ft.subcategory sc
      join fetch sc.category c
      join fetch ft.budgetEntry be
    where ft.team.teamId = :teamId
      and ft.transactionDate >= :start and ft.transactionDate < :end
    """)
    List<FinancialTransaction> findByTeamAndDateBetweenFetchAll(
        @Param("teamId") UUID teamId,
        @Param("start") Instant start,
        @Param("end") Instant end
    );
}
