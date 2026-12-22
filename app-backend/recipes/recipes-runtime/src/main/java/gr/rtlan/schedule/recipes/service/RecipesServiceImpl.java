package gr.rtlan.schedule.recipes.service;

import java.util.List;
import java.util.UUID;

import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.recipes.dto.RecipeDto;
import gr.rtlan.schedule.recipes.dto.RecipeWriteRequest;
import gr.rtlan.schedule.recipes.api.errors.RecipesErrorCode;
import gr.rtlan.schedule.recipes.api.errors.RecipesException;
import gr.rtlan.schedule.recipes.converter.context.CreateRecipeContext;
import gr.rtlan.schedule.recipes.domain.Recipe;
import gr.rtlan.schedule.recipes.mapper.RecipeMapper;
import gr.rtlan.schedule.recipes.repo.RecipeRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RecipesServiceImpl implements RecipesService {

    private final RecipeRepository recipeRepository;
    private final ConversionService conversionService;

    @Override
    public List<RecipeDto> getRecipes(UUID teamId, boolean favoriteOnly) {
        List<Recipe> entities = favoriteOnly
            ? recipeRepository.findByTeamIdAndFavoriteTrueOrderByTitleAsc(teamId)
            : recipeRepository.findByTeamIdOrderByTitleAsc(teamId);

        return entities.stream()
            .map(RecipeMapper::toDto)
            .toList();
    }

    @Override
    public RecipeDto getRecipe(UUID teamId, UUID recipeId) {
        Recipe entity = recipeRepository.findById(recipeId)
            .filter(recipe -> recipe.getTeamId().equals(teamId))
            .orElseThrow(() -> RecipesException.of(RecipesErrorCode.RECIPE_NOT_FOUND));

        return RecipeMapper.toDto(entity);
    }

    @Override
    @Transactional
    public RecipeDto createRecipe(UUID teamId, RecipeWriteRequest payload) {
        Recipe entity = conversionService.convert(new CreateRecipeContext(teamId, payload), Recipe.class);
        return RecipeMapper.toDto(recipeRepository.save(entity));
    }

    @Override
    @Transactional
    public RecipeDto updateRecipe(UUID teamId, UUID recipeId, RecipeWriteRequest payload) {
        Recipe existing = recipeRepository.findById(recipeId)
            .filter(recipe -> recipe.getTeamId().equals(teamId))
            .orElseThrow(() -> RecipesException.of(RecipesErrorCode.RECIPE_NOT_FOUND));

        RecipeMapper.applyWriteRequest(existing, payload);
        return RecipeMapper.toDto(recipeRepository.save(existing));
    }

    @Override
    @Transactional
    public void deleteRecipe(UUID teamId, UUID recipeId) {
        Recipe existing = recipeRepository.findById(recipeId)
            .filter(recipe -> recipe.getTeamId().equals(teamId))
            .orElseThrow(() -> RecipesException.of(RecipesErrorCode.RECIPE_NOT_FOUND));

        recipeRepository.delete(existing);
    }

    @Override
    @Transactional
    public RecipeDto toggleFavorite(UUID teamId, UUID recipeId) {
        Recipe existing = recipeRepository.findById(recipeId)
            .filter(recipe -> recipe.getTeamId().equals(teamId))
            .orElseThrow(() -> RecipesException.of(RecipesErrorCode.RECIPE_NOT_FOUND));

        existing.setFavorite(!existing.isFavorite());
        return RecipeMapper.toDto(recipeRepository.save(existing));
    }
}
