package gr.rtlan.schedule.info.mapper

import gr.rtlan.schedule.info.domain.FruitsAndVegetablesSeason
import gr.rtlan.schedule.info.dto.FruitsAndVegetablesSeasonDto
import spock.lang.Specification

import java.time.Instant

class SeasonMapperSpec extends Specification {

    SeasonMapper mapper = new SeasonMapper()

    def "toDto maps entity fields"() {
        given:
        Instant start = Instant.parse('2026-06-01T00:00:00Z')
        Instant end = Instant.parse('2026-09-30T00:00:00Z')
        Instant created = Instant.parse('2026-01-01T00:00:00Z')
        Instant updated = Instant.parse('2026-02-01T00:00:00Z')
        def entity = new FruitsAndVegetablesSeason(
            name: 'tomato',
            nameGr: 'Ντομάτα',
            emoji: '🍅',
            seasonStartDate: start,
            seasonEndDate: end,
            type: 'vegetable',
            createdAt: created,
            updatedAt: updated
        )

        when:
        FruitsAndVegetablesSeasonDto dto = mapper.toDto(entity)

        then:
        dto.name == 'tomato'
        dto.nameGr == 'Ντομάτα'
        dto.emoji == '🍅'
        dto.seasonStartDate == start
        dto.seasonEndDate == end
        dto.type == 'vegetable'
        dto.createdAt == created
        dto.updatedAt == updated
    }

    def "toEntity maps writable dto fields"() {
        given:
        Instant start = Instant.parse('2026-06-01T00:00:00Z')
        Instant end = Instant.parse('2026-09-30T00:00:00Z')
        def dto = new FruitsAndVegetablesSeasonDto(
            name: 'tomato',
            nameGr: 'Ντομάτα',
            emoji: '🍅',
            seasonStartDate: start,
            seasonEndDate: end,
            type: 'vegetable'
        )

        when:
        FruitsAndVegetablesSeason entity = mapper.toEntity(dto)

        then:
        entity.name == 'tomato'
        entity.nameGr == 'Ντομάτα'
        entity.emoji == '🍅'
        entity.seasonStartDate == start
        entity.seasonEndDate == end
        entity.type == 'vegetable'
        entity.createdAt == null
        entity.updatedAt == null
    }
}
