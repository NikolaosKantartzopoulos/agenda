package gr.rtlan.schedule.finances.validator

import gr.rtlan.schedule.finances.error.FinancesApplicationError
import gr.rtlan.schedule.finances.exception.FinancesException
import gr.rtlan.schedule.finances.repo.FinancialSubcategoryRepository
import spock.lang.Specification

class UniqueSubcategoryDisplayNameValidatorSpec extends Specification {

    FinancialSubcategoryRepository subcategoryRepo = Mock()
    UniqueSubcategoryDisplayNameValidator validator = new UniqueSubcategoryDisplayNameValidator(subcategoryRepo)

    UUID categoryId = UUID.randomUUID()

    def "create: passes when display name is unique within category"() {
        when:
        validator.validate(new UniqueSubcategoryDisplayNameContext(categoryId, 'Fuel', null))

        then:
        1 * subcategoryRepo.existsByCategory_IdAndDisplayNameIgnoreCase(categoryId, 'Fuel') >> false
        noExceptionThrown()
    }

    def "create: rejects duplicate display name"() {
        when:
        validator.validate(new UniqueSubcategoryDisplayNameContext(categoryId, 'Fuel', null))

        then:
        1 * subcategoryRepo.existsByCategory_IdAndDisplayNameIgnoreCase(categoryId, 'Fuel') >> true
        FinancesException ex = thrown()
        ex.code == FinancesApplicationError.SUBCATEGORY_ALREADY_EXISTS
        ex.meta['categoryId'] == categoryId
        ex.meta['displayName'] == 'Fuel'
    }

    def "update: passes when renamed display name is unique excluding current subcategory"() {
        given:
        UUID subcategoryId = UUID.randomUUID()

        when:
        validator.validate(new UniqueSubcategoryDisplayNameContext(categoryId, 'Parking', subcategoryId))

        then:
        1 * subcategoryRepo.existsByCategory_IdAndDisplayNameIgnoreCaseAndIdNot(categoryId, 'Parking', subcategoryId) >> false
        noExceptionThrown()
    }
}
