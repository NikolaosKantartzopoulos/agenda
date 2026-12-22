package gr.rtlan.schedule.finances.validator

import gr.rtlan.schedule.finances.error.FinancesApplicationError
import gr.rtlan.schedule.finances.exception.FinancesException
import gr.rtlan.schedule.finances.repo.FinancialSubcategoryRepository
import gr.rtlan.schedule.finances.repo.FinancialTransactionRepository
import spock.lang.Specification

class CategoryDeletableValidatorSpec extends Specification {

    FinancialTransactionRepository txRepo = Mock()
    FinancialSubcategoryRepository subcategoryRepo = Mock()
    CategoryDeletableValidator validator = new CategoryDeletableValidator(txRepo, subcategoryRepo)

    UUID teamId = UUID.randomUUID()
    UUID categoryId = UUID.randomUUID()

    def "passes when category has no transactions or subcategories"() {
        when:
        validator.validate(new CategoryDeletableContext(categoryId, teamId))

        then:
        1 * txRepo.countByCategory(categoryId) >> 0L
        1 * subcategoryRepo.countByCategory_Id(categoryId) >> 0L
        noExceptionThrown()
    }

    def "rejects when category has transactions"() {
        given:
        UUID subId = UUID.randomUUID()

        when:
        validator.validate(new CategoryDeletableContext(categoryId, teamId))

        then:
        1 * txRepo.countByCategory(categoryId) >> 2L
        1 * txRepo.findSubcategoryIdsWithTransactionsByCategory(categoryId) >> [subId]
        FinancesException ex = thrown()
        ex.code == FinancesApplicationError.CATEGORY_DELETE_FORBIDDEN_HAS_TRANSACTIONS
        ex.meta['transactionCount'] == '2'
    }

    def "rejects when category has subcategories"() {
        given:
        UUID subId = UUID.randomUUID()

        when:
        validator.validate(new CategoryDeletableContext(categoryId, teamId))

        then:
        1 * txRepo.countByCategory(categoryId) >> 0L
        1 * subcategoryRepo.countByCategory_Id(categoryId) >> 1L
        1 * subcategoryRepo.findIdsByCategory(categoryId) >> [subId]
        FinancesException ex = thrown()
        ex.code == FinancesApplicationError.CATEGORY_DELETE_FORBIDDEN_HAS_SUBCATS
        ex.meta['subcategoryCount'] == '1'
    }
}
