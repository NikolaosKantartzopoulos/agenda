package gr.rtlan.schedule.recipes.repo;

import gr.rtlan.schedule.recipes.domain.Recipe;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RecipeRepository extends JpaRepository<Recipe, UUID> {

    List<Recipe> findByTeamIdOrderByTitleAsc(UUID teamId);

    List<Recipe> findByTeamIdAndFavoriteTrueOrderByTitleAsc(UUID teamId);
}
