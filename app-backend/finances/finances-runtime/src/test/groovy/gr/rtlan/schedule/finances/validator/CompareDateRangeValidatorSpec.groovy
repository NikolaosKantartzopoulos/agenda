package gr.rtlan.schedule.finances.validator

import gr.rtlan.schedule.finances.error.FinancesApplicationError
import gr.rtlan.schedule.finances.exception.FinancesException
import spock.lang.Specification

import java.time.LocalDate

class CompareDateRangeValidatorSpec extends Specification {

    CompareDateRangeValidator validator = new CompareDateRangeValidator()

    def "passes when to is on or after from"() {
        when:
        validator.validate(new CompareDateRangeContext(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 6, 1)))

        then:
        noExceptionThrown()
    }

    def "passes when from and to are the same day"() {
        when:
        validator.validate(new CompareDateRangeContext(LocalDate.of(2026, 3, 15), LocalDate.of(2026, 3, 15)))

        then:
        noExceptionThrown()
    }

    def "rejects when to is before from"() {
        when:
        validator.validate(new CompareDateRangeContext(LocalDate.of(2026, 6, 1), LocalDate.of(2026, 1, 1)))

        then:
        FinancesException ex = thrown()
        ex.code == FinancesApplicationError.COMPARE_DATE_RANGE_INVALID
    }
}
