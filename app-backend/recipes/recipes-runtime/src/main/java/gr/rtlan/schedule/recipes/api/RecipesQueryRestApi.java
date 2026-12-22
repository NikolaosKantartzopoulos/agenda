package gr.rtlan.schedule.recipes.api;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.recipes.dto.RecipeDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/recipes")
@RequiredArgsConstructor
@Tag(name = "Recipes · Query")
public class RecipesQueryRestApi {

    private final RecipesApi recipesApi;

    @GetMapping
    @Operation(summary = "List recipes for the active team")
    public List<RecipeDto> getRecipes(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "favoriteOnly", defaultValue = "false") boolean favoriteOnly
    ) {
        return recipesApi.getRecipes(teamId, favoriteOnly);
    }

    @GetMapping("/{recipeId}")
    @Operation(summary = "Get a recipe by id")
    public RecipeDto getRecipe(
        @ActiveTeamId UUID teamId,
        @PathVariable("recipeId") UUID recipeId
    ) {
        return recipesApi.getRecipe(teamId, recipeId);
    }
}
