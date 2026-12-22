package gr.rtlan.schedule.finances.repo;

import gr.rtlan.schedule.finances.domain.FinancialCategory;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.springframework.data.jpa.repository.EntityGraph.EntityGraphType.FETCH;

public interface FinancialCategoryRepository extends JpaRepository<FinancialCategory, UUID> {

    boolean existsByTeam_TeamIdAndDisplayNameIgnoreCase(UUID teamId, String displayName);

    boolean existsByTeam_TeamIdAndDisplayNameIgnoreCaseAndIdNot(UUID teamId, String displayName, UUID excludeId);

    Optional<FinancialCategory> findByIdAndTeam_TeamId(UUID id, UUID teamId);

    @EntityGraph(type = FETCH, value = FinancialCategory.GRAPH_LIST)
    List<FinancialCategory> findAllByTeam_TeamIdOrderByDisplayNameAsc(UUID teamId);

    // Existence check for deletion validation
    boolean existsByIdAndTeam_TeamId(UUID id, UUID teamId);

    List<FinancialCategory> findAllByTeam_TeamId(UUID teamId);
}
