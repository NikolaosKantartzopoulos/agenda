package gr.rtlan.schedule.info.service

import gr.rtlan.schedule.info.api.errors.InfoErrorCode
import gr.rtlan.schedule.info.api.errors.InfoException
import gr.rtlan.schedule.info.domain.FruitsAndVegetablesSeason
import gr.rtlan.schedule.info.dto.FruitsAndVegetablesSeasonDto
import gr.rtlan.schedule.info.mapper.SeasonMapper
import gr.rtlan.schedule.info.repo.FruitsAndVegetablesSeasonRepository
import gr.rtlan.schedule.info.security.InfoSeasonsAdminAuthorization
import gr.rtlan.schedule.info.validator.UniqueInfoSeasonEntryValidator
import spock.lang.Specification

import java.time.Instant

class FruitsAndVegetablesSeasonsServiceImplSpec extends Specification {

    FruitsAndVegetablesSeasonRepository repository = Mock()
    SeasonMapper seasonMapper = new SeasonMapper()
    InfoSeasonsAdminAuthorization adminAuthorization = Mock()
    UniqueInfoSeasonEntryValidator uniqueInfoSeasonEntryValidator = Mock()
    FruitsAndVegetablesSeasonsServiceImpl service = new FruitsAndVegetablesSeasonsServiceImpl(
        repository, seasonMapper, adminAuthorization, uniqueInfoSeasonEntryValidator
    )

    def "getAllEntries returns mapped DTOs"() {
        given:
        def entity = entity('tomato')

        when:
        def result = service.getAllEntries()

        then:
        1 * repository.findAll() >> [entity]
        result*.name == ['tomato']
    }

    def "getByName returns mapped DTO when found"() {
        given:
        def entity = entity('tomato')

        when:
        def result = service.getByName('tomato')

        then:
        1 * repository.findById('tomato') >> Optional.of(entity)
        result.name == 'tomato'
    }

    def "getByName throws when entry missing"() {
        when:
        service.getByName('missing')

        then:
        1 * repository.findById('missing') >> Optional.empty()
        InfoException ex = thrown()
        ex.code == InfoErrorCode.INFO_ENTRY_NOT_FOUND
    }

    def "getInSeasonWindow returns recurring dates for #scenario"() {
        given:
        def produce = entity('tomato')
        produce.seasonStartDate = Instant.parse(storedStart)
        produce.seasonEndDate = Instant.parse(storedEnd)
        def outOfSeason = entity('watermelon')
        outOfSeason.seasonStartDate = Instant.parse('2025-08-01T00:00:00Z')
        outOfSeason.seasonEndDate = Instant.parse('2025-08-31T00:00:00Z')

        when:
        def result = service.getInSeasonWindow(15, Instant.parse(now))

        then:
        1 * repository.findAll() >> [produce, outOfSeason]
        0 * repository.save(_)
        result*.name == ['tomato']
        result[0].seasonStartDate == Instant.parse(expectedStart)
        result[0].seasonEndDate == Instant.parse(expectedEnd)
        produce.seasonStartDate == Instant.parse(storedStart)
        produce.seasonEndDate == Instant.parse(storedEnd)

        where:
        scenario                          | now                    | storedStart            | storedEnd              | expectedStart          | expectedEnd
        'a summer season'                 | '2026-07-15T12:00:00Z' | '2025-06-30T21:00:00Z' | '2025-07-30T21:00:00Z' | '2026-06-30T21:00:00Z' | '2026-07-30T21:00:00Z'
        'a winter season in December'     | '2026-12-16T12:00:00Z' | '2025-10-31T22:00:00Z' | '2026-04-29T21:00:00Z' | '2026-10-31T22:00:00Z' | '2027-04-29T21:00:00Z'
        'a winter season in January'      | '2027-01-05T12:00:00Z' | '2025-10-31T22:00:00Z' | '2026-04-29T21:00:00Z' | '2026-10-31T22:00:00Z' | '2027-04-29T21:00:00Z'
        'an upcoming January season'      | '2026-12-20T12:00:00Z' | '2024-12-31T22:00:00Z' | '2025-01-19T22:00:00Z' | '2026-12-31T22:00:00Z' | '2027-01-19T22:00:00Z'
        'a recently ended season'         | '2026-12-20T12:00:00Z' | '2025-10-31T22:00:00Z' | '2025-12-14T22:00:00Z' | '2026-10-31T22:00:00Z' | '2026-12-14T22:00:00Z'
        'February 29 in a non-leap year'  | '2027-03-02T12:00:00Z' | '2024-02-28T22:00:00Z' | '2024-03-14T22:00:00Z' | '2027-02-27T22:00:00Z' | '2027-03-14T22:00:00Z'
    }

    def "create validates uniqueness and persists entry"() {
        given:
        def body = dto('tomato')
        def saved = entity('tomato')

        when:
        def result = service.create(body)

        then:
        1 * adminAuthorization.requireAdmin()
        1 * uniqueInfoSeasonEntryValidator.validate('tomato')
        1 * repository.save(_ as FruitsAndVegetablesSeason) >> saved
        result.name == 'tomato'
    }

    def "update mutates existing entry fields"() {
        given:
        def existing = entity('tomato')
        def body = dto('tomato')
        body.nameGr = 'Updated'
        body.seasonStartDate = Instant.parse('2026-07-01T00:00:00Z')
        body.seasonEndDate = Instant.parse('2026-08-01T00:00:00Z')

        when:
        def result = service.update('tomato', body)

        then:
        1 * adminAuthorization.requireAdmin()
        1 * repository.findById('tomato') >> Optional.of(existing)
        1 * repository.save(existing) >> existing
        result.nameGr == 'Updated'
        existing.nameGr == 'Updated'
    }

    def "update throws when entry missing"() {
        when:
        service.update('missing', dto('missing'))

        then:
        1 * adminAuthorization.requireAdmin()
        1 * repository.findById('missing') >> Optional.empty()
        InfoException ex = thrown()
        ex.code == InfoErrorCode.INFO_ENTRY_NOT_FOUND
    }

    def "delete removes existing entry"() {
        when:
        service.delete('tomato')

        then:
        1 * adminAuthorization.requireAdmin()
        1 * repository.existsById('tomato') >> true
        1 * repository.deleteById('tomato')
    }

    def "delete throws when entry missing"() {
        when:
        service.delete('missing')

        then:
        1 * adminAuthorization.requireAdmin()
        1 * repository.existsById('missing') >> false
        InfoException ex = thrown()
        ex.code == InfoErrorCode.INFO_ENTRY_NOT_FOUND
    }

    def "capabilities reflects admin authorization"() {
        when:
        def result = service.capabilities('admin')

        then:
        1 * adminAuthorization.isAdmin('admin') >> true
        result.canManage
    }

    private static FruitsAndVegetablesSeason entity(String name) {
        new FruitsAndVegetablesSeason(
            name: name,
            nameGr: name,
            seasonStartDate: Instant.parse('2026-06-01T00:00:00Z'),
            seasonEndDate: Instant.parse('2026-09-30T00:00:00Z')
        )
    }

    private static FruitsAndVegetablesSeasonDto dto(String name) {
        new FruitsAndVegetablesSeasonDto(
            name: name,
            nameGr: name,
            seasonStartDate: Instant.parse('2026-06-01T00:00:00Z'),
            seasonEndDate: Instant.parse('2026-09-30T00:00:00Z')
        )
    }
}
