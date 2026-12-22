package gr.rtlan.schedule.recipes.api;

import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import gr.rtlan.schedule.recipes.dto.RecipeDto;
import gr.rtlan.schedule.recipes.dto.RecipeWriteRequest;
import gr.rtlan.schedule.recipes.service.RecipesService;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class RecipesApiImpl implements RecipesApi {

    private final RecipesService recipesService;

    @Override
    public List<RecipeDto> getRecipes(UUID teamId, boolean favoriteOnly) {
        return recipesService.getRecipes(teamId, favoriteOnly);
    }
    @Override
    public RecipeDto getRecipe(UUID teamId, UUID recipeId) {
        return recipesService.getRecipe(teamId, recipeId);
    }
    @Override
    public RecipeDto createRecipe(UUID teamId, RecipeWriteRequest payload) {
        return recipesService.createRecipe(teamId, payload);
    }
    @Override
    public RecipeDto updateRecipe(UUID teamId, UUID recipeId, RecipeWriteRequest payload) {
        return recipesService.updateRecipe(teamId, recipeId, payload);
    }
    @Override
    public void deleteRecipe(UUID teamId, UUID recipeId) {
        recipesService.deleteRecipe(teamId, recipeId);
    }
    @Override
    public RecipeDto toggleFavorite(UUID teamId, UUID recipeId) {
        return recipesService.toggleFavorite(teamId, recipeId);
    }
}
