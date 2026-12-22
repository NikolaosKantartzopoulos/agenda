package gr.rtlan.schedule.recipes.mapper;

import gr.rtlan.schedule.recipes.dto.RecipeDto;
import gr.rtlan.schedule.recipes.dto.RecipeWriteRequest;
import gr.rtlan.schedule.recipes.domain.Recipe;

public final class RecipeMapper {

    private RecipeMapper() {}

    public static RecipeDto toDto(Recipe entity) {
        return new RecipeDto(
            entity.getRecipeId(),
            entity.getTeamId(),
            entity.getTitle(),
            entity.getIngredients(),
            entity.getMethod(),
            entity.getEmoji(),
            entity.isFavorite(),
            entity.getCreatedAt(),
            entity.getUpdatedAt()
        );
    }

    public static void applyWriteRequest(Recipe existing, RecipeWriteRequest payload) {
        existing.setTitle(payload.title().trim());
        existing.setIngredients(payload.ingredients());
        existing.setMethod(payload.method());
        existing.setEmoji(payload.emoji());
        if (payload.favorite() != null) {
            existing.setFavorite(payload.favorite());
        }
    }
}
