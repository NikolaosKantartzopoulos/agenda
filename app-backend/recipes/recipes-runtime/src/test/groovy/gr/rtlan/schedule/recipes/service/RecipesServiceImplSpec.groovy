package gr.rtlan.schedule.recipes.service

import gr.rtlan.schedule.recipes.api.errors.RecipesErrorCode
import gr.rtlan.schedule.recipes.api.errors.RecipesException
import gr.rtlan.schedule.recipes.converter.context.CreateRecipeContext
import gr.rtlan.schedule.recipes.domain.Recipe
import gr.rtlan.schedule.recipes.dto.RecipeWriteRequest
import gr.rtlan.schedule.recipes.repo.RecipeRepository
import org.springframework.core.convert.ConversionService
import spock.lang.Specification

class RecipesServiceImplSpec extends Specification {

    RecipeRepository recipeRepository = Mock()
    ConversionService conversionService = Mock()
    RecipesServiceImpl service = new RecipesServiceImpl(recipeRepository, conversionService)

    UUID teamId = UUID.randomUUID()
    UUID recipeId = UUID.randomUUID()

    def "getRecipes returns all team recipes ordered by title"() {
        given:
        def entity = recipe(recipeId, teamId, 'Pasta', false)

        when:
        def result = service.getRecipes(teamId, false)

        then:
        1 * recipeRepository.findByTeamIdOrderByTitleAsc(teamId) >> [entity]
        result*.title() == ['Pasta']
    }

    def "getRecipes returns favorites only when requested"() {
        given:
        def entity = recipe(recipeId, teamId, 'Pasta', true)

        when:
        def result = service.getRecipes(teamId, true)

        then:
        1 * recipeRepository.findByTeamIdAndFavoriteTrueOrderByTitleAsc(teamId) >> [entity]
        result*.favorite() == [true]
    }

    def "getRecipe returns recipe for team"() {
        given:
        def entity = recipe(recipeId, teamId, 'Pasta', false)

        when:
        def result = service.getRecipe(teamId, recipeId)

        then:
        1 * recipeRepository.findById(recipeId) >> Optional.of(entity)
        result.id() == recipeId
    }

    def "getRecipe throws when recipe missing or belongs to another team"() {
        when:
        service.getRecipe(teamId, recipeId)

        then:
        1 * recipeRepository.findById(recipeId) >> Optional.empty()
        RecipesException ex = thrown()
        ex.code == RecipesErrorCode.RECIPE_NOT_FOUND
    }

    def "createRecipe converts and saves entity"() {
        given:
        def payload = new RecipeWriteRequest('Pasta', null, null, null, false)
        def entity = recipe(recipeId, teamId, 'Pasta', false)

        when:
        def result = service.createRecipe(teamId, payload)

        then:
        1 * conversionService.convert(_ as CreateRecipeContext, Recipe.class) >> entity
        1 * recipeRepository.save(entity) >> entity
        result.title() == 'Pasta'
    }

    def "updateRecipe applies payload and saves"() {
        given:
        def existing = recipe(recipeId, teamId, 'Old', false)
        def payload = new RecipeWriteRequest('New', 'rice', null, null, true)

        when:
        def result = service.updateRecipe(teamId, recipeId, payload)

        then:
        1 * recipeRepository.findById(recipeId) >> Optional.of(existing)
        1 * recipeRepository.save(existing) >> existing
        result.title() == 'New'
        existing.title == 'New'
        existing.favorite
    }

    def "deleteRecipe removes existing recipe"() {
        given:
        def existing = recipe(recipeId, teamId, 'Pasta', false)

        when:
        service.deleteRecipe(teamId, recipeId)

        then:
        1 * recipeRepository.findById(recipeId) >> Optional.of(existing)
        1 * recipeRepository.delete(existing)
    }

    def "toggleFavorite flips favorite flag"() {
        given:
        def existing = recipe(recipeId, teamId, 'Pasta', false)

        when:
        def result = service.toggleFavorite(teamId, recipeId)

        then:
        1 * recipeRepository.findById(recipeId) >> Optional.of(existing)
        1 * recipeRepository.save(existing) >> existing
        existing.favorite
        result.favorite()
    }

    private static Recipe recipe(UUID recipeId, UUID teamId, String title, boolean favorite) {
        Recipe.builder()
            .recipeId(recipeId)
            .teamId(teamId)
            .title(title)
            .favorite(favorite)
            .build()
    }
}
