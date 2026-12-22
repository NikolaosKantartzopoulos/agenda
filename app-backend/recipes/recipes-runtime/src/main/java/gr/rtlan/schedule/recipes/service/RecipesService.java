package gr.rtlan.schedule.recipes.service;

import java.util.List;
import java.util.UUID;
import gr.rtlan.schedule.recipes.dto.RecipeDto;
import gr.rtlan.schedule.recipes.dto.RecipeWriteRequest;

public interface RecipesService {
    List<RecipeDto> getRecipes(UUID teamId, boolean favoriteOnly);
    RecipeDto getRecipe(UUID teamId, UUID recipeId);
    RecipeDto createRecipe(UUID teamId, RecipeWriteRequest payload);
    RecipeDto updateRecipe(UUID teamId, UUID recipeId, RecipeWriteRequest payload);
    void deleteRecipe(UUID teamId, UUID recipeId);
    RecipeDto toggleFavorite(UUID teamId, UUID recipeId);
}
