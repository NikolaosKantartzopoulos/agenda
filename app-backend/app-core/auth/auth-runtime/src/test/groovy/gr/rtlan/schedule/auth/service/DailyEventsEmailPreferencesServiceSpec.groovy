package gr.rtlan.schedule.auth.service

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser
import gr.rtlan.schedule.auth.dto.users.DailyEventsEmailPreferences
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository
import jakarta.validation.Validation
import spock.lang.Specification
import spock.lang.Unroll

class DailyEventsEmailPreferencesServiceSpec extends Specification {

    AgendaApplicationUserRepository users = Mock()
    def service = new DailyEventsEmailPreferencesService(users)

    def 'new users default to disabled with the eight oclock hour'() {
        given:
        users.findByUsername('alice') >> Optional.of(new AgendaApplicationUser())

        expect:
        service.get('alice') == new DailyEventsEmailPreferences(false, 8)
    }

    def 'updates only the authenticated users preferences and retains delivery history'() {
        given:
        def today = java.time.LocalDate.of(2026, 11, 9)
        def user = new AgendaApplicationUser(dailyEventsEmailLastSentDate: today)

        when:
        def result = service.update('alice', new DailyEventsEmailPreferences(true, 21))

        then:
        1 * users.lockForDailyEventsEmail('alice') >> Optional.of(user)
        result == new DailyEventsEmailPreferences(true, 21)
        user.dailyEventsEmailEnabled
        user.dailyEventsEmailHour == 21
        user.dailyEventsEmailLastSentDate == today
    }

    @Unroll
    def 'validates whole hours and required fields: #enabled / #hour'() {
        given:
        def factory = Validation.buildDefaultValidatorFactory()

        expect:
        factory.validator.validate(new DailyEventsEmailPreferences(enabled, hour)).empty == valid

        cleanup:
        factory.close()

        where:
        enabled | hour | valid
        true    | 0    | true
        true    | 23   | true
        false   | 8    | true
        true    | -1   | false
        true    | 24   | false
        true    | null | false
        null    | 8    | false
    }
}
