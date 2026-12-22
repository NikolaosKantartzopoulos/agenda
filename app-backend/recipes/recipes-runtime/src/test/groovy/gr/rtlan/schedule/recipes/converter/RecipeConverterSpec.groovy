package gr.rtlan.schedule.recipes.converter

import gr.rtlan.schedule.recipes.converter.context.CreateRecipeContext
import gr.rtlan.schedule.recipes.domain.Recipe
import gr.rtlan.schedule.recipes.dto.RecipeWriteRequest
import spock.lang.Specification

class RecipeConverterSpec extends Specification {

    RecipeConverter converter = new RecipeConverterImpl()

    def "create: trims title and defaults favorite to false when null"() {
        given:
        UUID teamId = UUID.randomUUID()
        def request = new RecipeWriteRequest('  Pasta  ', 'flour', 'boil', '🍝', null)

        when:
        Recipe entity = converter.convert(new CreateRecipeContext(teamId, request))

        then:
        entity.teamId == teamId
        entity.title == 'Pasta'
        entity.ingredients == 'flour'
        entity.method == 'boil'
        entity.emoji == '🍝'
        !entity.favorite
    }

    def "create: preserves explicit favorite flag"() {
        given:
        UUID teamId = UUID.randomUUID()
        def request = new RecipeWriteRequest('Soup', null, null, null, true)

        when:
        Recipe entity = converter.convert(new CreateRecipeContext(teamId, request))

        then:
        entity.title == 'Soup'
        entity.favorite
    }
}
