package gr.rtlan.schedule.finances.validator

import gr.rtlan.schedule.finances.error.FinancesApplicationError
import gr.rtlan.schedule.finances.exception.FinancesException
import gr.rtlan.schedule.finances.repo.FinancialCategoryRepository
import spock.lang.Specification

class UniqueCategoryDisplayNameValidatorSpec extends Specification {

    FinancialCategoryRepository categoryRepo = Mock()
    UniqueCategoryDisplayNameValidator validator = new UniqueCategoryDisplayNameValidator(categoryRepo)

    UUID teamId = UUID.randomUUID()

    def "create: passes when display name is unique within team"() {
        when:
        validator.validate(new UniqueCategoryDisplayNameContext(teamId, 'Groceries', null))

        then:
        1 * categoryRepo.existsByTeam_TeamIdAndDisplayNameIgnoreCase(teamId, 'Groceries') >> false
        noExceptionThrown()
    }

    def "create: rejects duplicate display name"() {
        when:
        validator.validate(new UniqueCategoryDisplayNameContext(teamId, 'Groceries', null))

        then:
        1 * categoryRepo.existsByTeam_TeamIdAndDisplayNameIgnoreCase(teamId, 'Groceries') >> true
        FinancesException ex = thrown()
        ex.code == FinancesApplicationError.CATEGORY_ALREADY_EXISTS
        ex.meta['teamId'] == teamId
        ex.meta['displayName'] == 'Groceries'
    }

    def "update: passes when renamed display name is unique excluding current category"() {
        given:
        UUID categoryId = UUID.randomUUID()

        when:
        validator.validate(new UniqueCategoryDisplayNameContext(teamId, 'Transport', categoryId))

        then:
        1 * categoryRepo.existsByTeam_TeamIdAndDisplayNameIgnoreCaseAndIdNot(teamId, 'Transport', categoryId) >> false
        noExceptionThrown()
    }

    def "update: rejects duplicate display name on another category"() {
        given:
        UUID categoryId = UUID.randomUUID()

        when:
        validator.validate(new UniqueCategoryDisplayNameContext(teamId, 'Transport', categoryId))

        then:
        1 * categoryRepo.existsByTeam_TeamIdAndDisplayNameIgnoreCaseAndIdNot(teamId, 'Transport', categoryId) >> true
        FinancesException ex = thrown()
        ex.code == FinancesApplicationError.CATEGORY_ALREADY_EXISTS
    }
}
