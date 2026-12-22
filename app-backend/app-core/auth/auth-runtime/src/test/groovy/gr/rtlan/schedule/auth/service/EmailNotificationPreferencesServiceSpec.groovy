package gr.rtlan.schedule.auth.service

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser
import gr.rtlan.schedule.auth.dto.users.EmailNotificationPreferences
import gr.rtlan.schedule.auth.exception.AuthException
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository
import jakarta.validation.Validation
import spock.lang.Specification

import java.time.LocalDate

class EmailNotificationPreferencesServiceSpec extends Specification {

    AgendaApplicationUserRepository users = Mock()
    def service = new EmailNotificationPreferencesService(users)

    def 'new notification types are opt in and existing daily preferences are retained'() {
        given:
        users.findByUsername('alice') >> Optional.of(new AgendaApplicationUser(
            dailyEventsEmailEnabled: true, dailyEventsEmailHour: 16))

        expect:
        service.get('alice') == new EmailNotificationPreferences(false, false, false, false, true, 16)
    }

    def 'saves independent preferences only for the current user and preserves delivery history'() {
        given:
        def date = LocalDate.of(2026, 11, 9)
        def user = new AgendaApplicationUser(dailyEventsEmailLastSentDate: date,
            weeklyAgendaEmailLastSentDate: date, tomorrowUpdatesEmailLastSentDate: date)
        def preferences = new EmailNotificationPreferences(true, false, true, false, true, 21)

        when:
        def saved = service.update('alice', preferences)

        then:
        1 * users.lockForDailyEventsEmail('alice') >> Optional.of(user)
        saved == preferences
        user.newEventEmailEnabled
        !user.scheduleChangeEmailEnabled
        user.weeklyAgendaEmailEnabled
        !user.tomorrowUpdatesEmailEnabled
        user.dailyEventsEmailEnabled
        user.dailyEventsEmailHour == 21
        user.dailyEventsEmailLastSentDate == date
        user.weeklyAgendaEmailLastSentDate == date
        user.tomorrowUpdatesEmailLastSentDate == date
    }

    def 'unknown user cannot change preferences'() {
        given:
        users.lockForDailyEventsEmail('missing') >> Optional.empty()

        when:
        service.update('missing', new EmailNotificationPreferences(true, true, true, true, true, 8))

        then:
        thrown(AuthException)
    }

    def 'requires all toggles and a valid whole hour'() {
        given:
        def factory = Validation.buildDefaultValidatorFactory()

        expect:
        factory.validator.validate(new EmailNotificationPreferences(true, false, true, false, true, 23)).empty
        !factory.validator.validate(new EmailNotificationPreferences(true, false, true, false, true, 24)).empty
        !factory.validator.validate(new EmailNotificationPreferences(null, false, true, false, true, 8)).empty

        cleanup:
        factory.close()
    }
}
