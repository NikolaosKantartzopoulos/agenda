package gr.rtlan.schedule.shopping.repo;

import gr.rtlan.schedule.shopping.domain.ShoppingSubcategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ShoppingSubcategoryRepository extends JpaRepository<ShoppingSubcategory, UUID> {

    boolean existsByCategory_IdAndDisplayNameIgnoreCase(UUID categoryId, String displayName);

    boolean existsByCategory_IdAndDisplayNameIgnoreCaseAndIdNot(
        UUID categoryId,
        String displayName,
        UUID excludeId
    );

    Optional<ShoppingSubcategory> findByIdAndCategory_TeamId(UUID subcategoryId, UUID teamId);
}
