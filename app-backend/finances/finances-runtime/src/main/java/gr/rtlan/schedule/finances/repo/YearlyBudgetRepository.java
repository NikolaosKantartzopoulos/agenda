package gr.rtlan.schedule.finances.repo;

import gr.rtlan.schedule.finances.domain.YearlyBudget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface YearlyBudgetRepository extends JpaRepository<YearlyBudget, UUID> {

    // derived queries
    Optional<YearlyBudget> findByTeam_TeamIdAndFiscalYear(UUID teamId, Integer fiscalYear);

    List<YearlyBudget> findAllByTeam_TeamIdOrderByFiscalYearDesc(UUID teamId);

    boolean existsByTeam_TeamIdAndFiscalYear(UUID teamId, Integer fiscalYear);

    // ID-only lookups
    @Query("""
           select y.id
           from YearlyBudget y
           where y.team.teamId = :teamId and y.fiscalYear = :year
           """)
    Optional<UUID> findIdByTeam_TeamIdAndFiscalYear(@Param("teamId") UUID teamId,
                                                    @Param("year") Integer year);

    @Query("""
           select y.id
           from YearlyBudget y
           where y.team.teamId = :teamId
           order by y.fiscalYear desc
           """)
    List<UUID> findIdsByTeam_TeamId(@Param("teamId") UUID teamId);

    @Query("select l.id from YearlyBudgetLine l where l.budgetEntry.id = :budgetEntryId")
    List<UUID> findIdsByBudgetEntry_Id(@Param("budgetEntryId") UUID budgetEntryId);

    @Query("""
       select l.id
       from YearlyBudgetLine l
       where l.budgetEntry.id = :budgetEntryId
       """)
    List<UUID> findIdsByBudgetEntryId(@Param("budgetEntryId") UUID budgetEntryId);

    List<YearlyBudget> findAllByTeam_TeamIdAndFiscalYearBetweenOrderByFiscalYearAsc(
        UUID teamId, int startYear, int endYear
    );
}
