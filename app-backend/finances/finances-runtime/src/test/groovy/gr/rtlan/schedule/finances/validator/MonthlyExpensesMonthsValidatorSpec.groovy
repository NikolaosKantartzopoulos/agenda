package gr.rtlan.schedule.finances.validator

import gr.rtlan.schedule.finances.error.FinancesApplicationError
import gr.rtlan.schedule.finances.exception.FinancesException
import spock.lang.Specification

class MonthlyExpensesMonthsValidatorSpec extends Specification {

    MonthlyExpensesMonthsValidator validator = new MonthlyExpensesMonthsValidator()

    def "passes for positive month count"() {
        when:
        validator.validate(6)

        then:
        noExceptionThrown()
    }

    def "rejects null months"() {
        when:
        validator.validate(null)

        then:
        FinancesException ex = thrown()
        ex.code == FinancesApplicationError.MONTHLY_EXPENSES_MONTHS_INVALID
    }

    def "rejects zero or negative months"() {
        when:
        validator.validate(0)

        then:
        FinancesException ex = thrown()
        ex.code == FinancesApplicationError.MONTHLY_EXPENSES_MONTHS_INVALID
    }
}
