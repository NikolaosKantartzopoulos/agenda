package gr.rtlan.schedule.finances.repo;

import gr.rtlan.schedule.finances.domain.YearlyBudgetLine;
import gr.rtlan.schedule.finances.repo.proj.YearlyBudgetLineFlat;
import gr.rtlan.schedule.finances.repo.proj.YearlyBudgetLineKeyAmount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

public interface YearlyBudgetLineRepository extends JpaRepository<YearlyBudgetLine, UUID> {

    // Tree / summary

    @Query("""
        select
          l.id as lineId,
          c.id as categoryId,
          c.displayName as categoryName,
          s.id as subcategoryId,
          s.displayName as subcategoryName,
          be.id as budgetEntryId,
          be.user.username as entryLabel,
          l.amountPlanned as amountPlanned
        from YearlyBudgetLine l
          join l.budgetEntry be
          join be.subcategory s
          join s.category c
        where l.yearlyBudget.id = :yearlyBudgetId
        order by
          c.displayName asc,
          s.displayName asc,
          case when be.user.username is null then 1 else 0 end,
          be.user.username asc
        """)
    List<YearlyBudgetLineFlat> findFlatByYearlyBudgetId(@Param("yearlyBudgetId") UUID yearlyBudgetId);

    @Query("""
        select sum(l.amountPlanned)
        from YearlyBudgetLine l
        where l.yearlyBudget.id = :yearlyBudgetId
        """)
    Optional<BigDecimal> sumAmountByYearlyBudgetId(@Param("yearlyBudgetId") UUID yearlyBudgetId);

    // Lines for year (compact projection)
    @Query("""
        select
          l.id as lineId,
          be.id as budgetEntryId,
          l.amountPlanned as amountPlanned
        from YearlyBudgetLine l
          join l.budgetEntry be
        where l.yearlyBudget.id = :yearlyBudgetId
        """)
    List<YearlyBudgetLineKeyAmount> findKeyAmountByYearlyBudgetId(@Param("yearlyBudgetId") UUID yearlyBudgetId);

    // Lookups / existence

    Optional<YearlyBudgetLine> findByYearlyBudget_IdAndBudgetEntry_Id(UUID yearlyBudgetId, UUID budgetEntryId);
    Optional<YearlyBudgetLine> findByYearlyBudget_IdAndId(UUID yearlyBudgetId, UUID lineId);
    boolean existsById(UUID id);

    // Delete guards (single + aggregates)

    // budget-entry
    long countByBudgetEntry_Id(UUID budgetEntryId);

    @Query("""
        select l.id
        from YearlyBudgetLine l
        where l.budgetEntry.id = :budgetEntryId
        """)
    List<UUID> findIdsByBudgetEntryId(@Param("budgetEntryId") UUID budgetEntryId);

    // subcategory
    long countByBudgetEntry_Subcategory_Id(UUID subcategoryId);

    @Query("""
        select l.id
        from YearlyBudgetLine l
        where l.budgetEntry.subcategory.id = :subcategoryId
        """)
    List<UUID> findLineIdsBySubcategory(@Param("subcategoryId") UUID subcategoryId);

    // category
    long countByBudgetEntry_Subcategory_Category_Id(UUID categoryId);

    @Query("""
        select l.id
        from YearlyBudgetLine l
        where l.budgetEntry.subcategory.category.id = :categoryId
        """)
    List<UUID> findLineIdsByCategory(@Param("categoryId") UUID categoryId);

    // batch lookups

    @Query("""
        select distinct l.budgetEntry.id
        from YearlyBudgetLine l
        where l.budgetEntry.id in :entryIds
        """)
    Set<UUID> findReferencedEntryIds(@Param("entryIds") Set<UUID> entryIds);

    @Query("""
        select distinct l.budgetEntry.subcategory.id
        from YearlyBudgetLine l
        where l.budgetEntry.subcategory.id in :subcategoryIds
        """)
    Set<UUID> findReferencedSubcategoryIds(@Param("subcategoryIds") Set<UUID> subcategoryIds);

    @Query("""
        select distinct l.budgetEntry.subcategory.category.id
        from YearlyBudgetLine l
        where l.budgetEntry.subcategory.category.id in :categoryIds
        """)
    Set<UUID> findReferencedCategoryIds(@Param("categoryIds") Set<UUID> categoryIds);


    @Query("""
        select ybl
        from YearlyBudgetLine ybl
        join fetch ybl.yearlyBudget yb
        join fetch ybl.budgetEntry be
        join fetch be.subcategory sc
        join fetch sc.category cat
        where yb.team.teamId = :teamId
          and yb.fiscalYear in :years
    """)
    List<YearlyBudgetLine> findAllForTeamAndYearsFetchAll(
        @Param("teamId") UUID teamId,
        @Param("years") Set<Integer> years
    );

    // helpful for diagnostics / fallback logging
    @Query("""
        select ybl
        from YearlyBudgetLine ybl
        join fetch ybl.yearlyBudget yb
        join fetch ybl.budgetEntry be
        join fetch be.subcategory sc
        join fetch sc.category cat
        where yb.team.teamId = :teamId
    """)
    List<YearlyBudgetLine> findAllForTeamFetchAll(@Param("teamId") UUID teamId);

    @Query("""
    select distinct yb.fiscalYear
    from YearlyBudgetLine ybl
    join ybl.yearlyBudget yb
    where yb.team.teamId = :teamId
      and yb.fiscalYear in :years
""")
    Set<Integer> findFiscalYearsWithLines(
        @Param("teamId") UUID teamId,
        @Param("years") Set<Integer> years
    );

    @Modifying
    @Transactional
    void deleteAllByYearlyBudget_Id(UUID yearlyBudgetId);
}
