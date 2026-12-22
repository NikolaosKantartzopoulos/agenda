package gr.rtlan.schedule.finances.repo;

import gr.rtlan.schedule.finances.domain.FinancialSubcategory;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.springframework.data.jpa.repository.EntityGraph.EntityGraphType.FETCH;

public interface FinancialSubcategoryRepository extends JpaRepository<FinancialSubcategory, UUID> {

    // ── Uniqueness / existence
    long countByCategory_Id(UUID categoryId);
    boolean existsByCategory_IdAndDisplayNameIgnoreCase(UUID categoryId, String displayName);
    boolean existsByCategory_IdAndDisplayNameIgnoreCaseAndIdNot(UUID categoryId, String displayName, UUID excludeId);

    // Handy ownership checks
    boolean existsByIdAndTeam_TeamId(UUID id, UUID teamId);

    // ── Lookups
    Optional<FinancialSubcategory> findByIdAndTeam_TeamId(UUID id, UUID teamId);

    @EntityGraph(type = FETCH, value = FinancialSubcategory.GRAPH_LIST)
    List<FinancialSubcategory> findAllByCategory_IdAndTeam_TeamIdOrderByDisplayNameAsc(UUID categoryId, UUID teamId);

    // NOTE: This long method name is valid; it sorts by two fields:
    // Category.displayName ASC, then Subcategory.displayName ASC.
    @EntityGraph(type = FETCH, value = FinancialSubcategory.GRAPH_LIST)
    List<FinancialSubcategory> findAllByTeam_TeamIdOrderByCategory_DisplayNameAscDisplayNameAsc(UUID teamId);

    List<FinancialSubcategory> findAllByTeam_TeamIdAndCategory_IdIn(UUID teamId, List<UUID> categoryIds);

    // ── For friendly “in-use” error payloads (collect exact dependent IDs)
    @Query("select s.id from FinancialSubcategory s where s.category.id = :categoryId")
    List<UUID> findIdsByCategoryId(@Param("categoryId") UUID categoryId);

    @Query("select s.id from FinancialSubcategory s where s.category.id = :categoryId")
    List<UUID> findIdsByCategory_Id(@Param("categoryId") UUID categoryId);

    @Query("select s.id from FinancialSubcategory s where s.category.id = :categoryId")
    List<UUID> findIdsByCategory(@Param("categoryId") UUID categoryId);

    List<FinancialSubcategory> findAllByTeam_TeamId(UUID teamId);

    @EntityGraph(type = FETCH, value = FinancialSubcategory.GRAPH_CONTEXT)
    @Query("SELECT s FROM FinancialSubcategory s WHERE s.team.teamId = :teamId")
    List<FinancialSubcategory> findContextBundleByTeamId(@Param("teamId") UUID teamId);

    @EntityGraph(type = FETCH, value = FinancialSubcategory.GRAPH_OWNED_WITH_TEAM)
    @Query("SELECT s FROM FinancialSubcategory s WHERE s.team.teamId = :teamId AND s.owner IS NOT NULL")
    List<FinancialSubcategory> findOwnedWithTeamByTeamId(@Param("teamId") UUID teamId);

}
