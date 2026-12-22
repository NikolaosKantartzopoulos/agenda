package gr.rtlan.schedule.recipes.api;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.recipes.dto.RecipeDto;
import gr.rtlan.schedule.recipes.dto.RecipeWriteRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/recipes")
@RequiredArgsConstructor
@Tag(name = "Recipes · Commands")
public class RecipesCommandRestApi {

    private final RecipesApi recipesApi;

    @PostMapping
    @Operation(summary = "Create a recipe")
    public RecipeDto createRecipe(
        @ActiveTeamId UUID teamId,
        @Valid @RequestBody RecipeWriteRequest payload
    ) {
        return recipesApi.createRecipe(teamId, payload);
    }

    @PostMapping("/{recipeId}/toggle-favorite")
    @Operation(summary = "Toggle recipe favorite status")
    public RecipeDto toggleFavorite(
        @ActiveTeamId UUID teamId,
        @PathVariable("recipeId") UUID recipeId
    ) {
        return recipesApi.toggleFavorite(teamId, recipeId);
    }

    @PutMapping("/{recipeId}")
    @Operation(summary = "Update a recipe")
    public RecipeDto updateRecipe(
        @ActiveTeamId UUID teamId,
        @PathVariable("recipeId") UUID recipeId,
        @Valid @RequestBody RecipeWriteRequest payload
    ) {
        return recipesApi.updateRecipe(teamId, recipeId, payload);
    }

    @DeleteMapping("/{recipeId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Delete a recipe")
    public void deleteRecipe(
        @ActiveTeamId UUID teamId,
        @PathVariable("recipeId") UUID recipeId
    ) {
        recipesApi.deleteRecipe(teamId, recipeId);
    }
}
