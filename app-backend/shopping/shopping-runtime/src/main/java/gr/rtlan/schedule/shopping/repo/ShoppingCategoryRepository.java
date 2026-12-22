package gr.rtlan.schedule.shopping.repo;

import gr.rtlan.schedule.shopping.domain.ShoppingCategory;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ShoppingCategoryRepository extends JpaRepository<ShoppingCategory, UUID> {

    boolean existsByTeamIdAndDisplayNameIgnoreCase(UUID teamId, String displayName);

    boolean existsByTeamIdAndDisplayNameIgnoreCaseAndIdNot(UUID teamId, String displayName, UUID excludeId);

    Optional<ShoppingCategory> findByIdAndTeamId(UUID categoryId, UUID teamId);

    @EntityGraph(attributePaths = {"subcategories", "subcategories.items"})
    List<ShoppingCategory> findAllByTeamIdOrderByDisplayNameAsc(UUID teamId);

    default List<ShoppingCategory> fetchFullTreeForTeam(UUID teamId) {
        return findAllByTeamIdOrderByDisplayNameAsc(teamId);
    }
}
