package gr.rtlan.schedule.recipes.mapper

import gr.rtlan.schedule.recipes.domain.Recipe
import gr.rtlan.schedule.recipes.dto.RecipeDto
import gr.rtlan.schedule.recipes.dto.RecipeWriteRequest
import spock.lang.Specification

import java.time.Instant

class RecipeMapperSpec extends Specification {

    def "toDto maps entity fields"() {
        given:
        UUID recipeId = UUID.randomUUID()
        UUID teamId = UUID.randomUUID()
        Instant created = Instant.parse('2026-01-01T00:00:00Z')
        Instant updated = Instant.parse('2026-02-01T00:00:00Z')
        def entity = Recipe.builder()
            .recipeId(recipeId)
            .teamId(teamId)
            .title('Pasta')
            .ingredients('flour')
            .method('boil')
            .emoji('🍝')
            .favorite(true)
            .createdAt(created)
            .updatedAt(updated)
            .build()

        when:
        RecipeDto dto = RecipeMapper.toDto(entity)

        then:
        dto.id() == recipeId
        dto.teamId() == teamId
        dto.title() == 'Pasta'
        dto.ingredients() == 'flour'
        dto.method() == 'boil'
        dto.emoji() == '🍝'
        dto.favorite()
        dto.createdAt() == created
        dto.updatedAt() == updated
    }

    def "applyWriteRequest trims title and updates fields"() {
        given:
        def existing = Recipe.builder().title('Old').favorite(false).build()
        def payload = new RecipeWriteRequest('  New Title  ', 'rice', 'simmer', '🍚', true)

        when:
        RecipeMapper.applyWriteRequest(existing, payload)

        then:
        existing.title == 'New Title'
        existing.ingredients == 'rice'
        existing.method == 'simmer'
        existing.emoji == '🍚'
        existing.favorite
    }

    def "applyWriteRequest keeps favorite when payload favorite is null"() {
        given:
        def existing = Recipe.builder().title('Old').favorite(true).build()
        def payload = new RecipeWriteRequest('Old', null, null, null, null)

        when:
        RecipeMapper.applyWriteRequest(existing, payload)

        then:
        existing.favorite
    }
}
