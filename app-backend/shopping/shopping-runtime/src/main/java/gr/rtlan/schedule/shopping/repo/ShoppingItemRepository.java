package gr.rtlan.schedule.shopping.repo;

import gr.rtlan.schedule.shopping.domain.ShoppingItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ShoppingItemRepository extends JpaRepository<ShoppingItem, UUID> {

    boolean existsBySubcategory_IdAndDisplayNameIgnoreCase(UUID subcategoryId, String displayName);

    boolean existsBySubcategory_IdAndDisplayNameIgnoreCaseAndIdNot(
            UUID subcategoryId,
            String displayName,
            UUID excludeId
    );

    Optional<ShoppingItem> findByIdAndSubcategory_Category_TeamId(UUID itemId, UUID teamId);
}
