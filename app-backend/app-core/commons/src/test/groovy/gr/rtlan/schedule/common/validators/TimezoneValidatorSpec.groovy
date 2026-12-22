package gr.rtlan.schedule.common.validators

import spock.lang.Specification

class TimezoneValidatorSpec extends Specification {

    TimezoneValidator validator = new TimezoneValidator()

    def "accepts valid IANA timezone"() {
        expect:
        validator.isValid('Europe/Athens', null)
    }

    def "accepts trimmed timezone id"() {
        expect:
        validator.isValid('  UTC  ', null)
    }

    def "rejects null, blank, and invalid timezone"() {
        expect:
        !validator.isValid(value, null)

        where:
        value << [null, '', '   ', 'Not/A/Timezone']
    }
}
