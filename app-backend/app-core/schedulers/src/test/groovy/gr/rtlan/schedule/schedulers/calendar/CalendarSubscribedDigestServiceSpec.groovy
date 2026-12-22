package gr.rtlan.schedule.schedulers.calendar

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository
import gr.rtlan.schedule.auth.repository.UserTeamRepository
import gr.rtlan.schedule.calendar.api.CalendarApi
import gr.rtlan.schedule.calendar.dto.EventEntryDto
import jakarta.mail.MessagingException
import spock.lang.Specification
import spock.lang.Unroll

import java.time.Clock
import java.time.Instant
import java.time.LocalDate

class CalendarSubscribedDigestServiceSpec extends Specification {

    AgendaApplicationUserRepository users = Mock()
    UserTeamRepository teams = Mock()
    CalendarApi calendar = Mock()
    CalendarDigestMailService mail = Mock()
    def service = new CalendarSubscribedDigestService(users, teams, calendar, mail)
    def user = new AgendaApplicationUser(username: 'alice', email: 'alice@example.com',
        weeklyAgendaEmailEnabled: true, tomorrowUpdatesEmailEnabled: true)
    def first = UUID.randomUUID()
    def second = UUID.randomUUID()
    def today = LocalDate.of(2026, 11, 9)

    def setup() {
        service.clock = Clock.fixed(Instant.parse('2026-11-09T21:00:00Z'), CalendarDailyDigestService.ATHENS)
        users.lockForDailyEventsEmail('alice') >> Optional.of(user)
        teams.findActiveTeamsForUser('alice') >> [
            new TeamPublicInfoDto(first, 'First', null, null),
            new TeamPublicInfoDto(second, 'Second', null, null)
        ]
    }

    def 'weekly summary merges active teams, deduplicates and excludes deleted events'() {
        given:
        def event = eventAt('2026-11-16T10:00:00Z')
        def deleted = eventAt('2026-11-16T11:00:00Z')
        deleted.markedForDeletion = true

        when:
        service.sendForUser('alice', true)

        then:
        1 * calendar.getDigestEventsInRange(first, null, 'Europe/Athens', today.plusDays(7), today.plusDays(13)) >> [event, deleted]
        1 * calendar.getDigestEventsInRange(second, null, 'Europe/Athens', today.plusDays(7), today.plusDays(13)) >> [event]
        1 * mail.sendWeeklyDigest('alice', 'alice@example.com', today.plusDays(7), today.plusDays(13), [event])
        user.weeklyAgendaEmailLastSentDate == today
        user.tomorrowUpdatesEmailLastSentDate == null
    }

    def 'tomorrow updates query each active team using the last Sunday cutoff'() {
        given:
        def event = eventAt('2026-11-10T10:00:00Z')

        when:
        service.sendForUser('alice', false)

        then:
        1 * calendar.getDigestMidWeekTomorrowEvents(first, null, 'Europe/Athens', today.plusDays(1),
            Instant.parse('2026-11-08T21:00:00Z')) >> [event]
        1 * calendar.getDigestMidWeekTomorrowEvents(second, null, 'Europe/Athens', today.plusDays(1),
            Instant.parse('2026-11-08T21:00:00Z')) >> []
        1 * mail.sendMidWeekTomorrowReminder('alice', 'alice@example.com', today.plusDays(1), [event])
        user.tomorrowUpdatesEmailLastSentDate == today
        user.weeklyAgendaEmailLastSentDate == null
    }

    @Unroll
    def 'empty digests never send emails: weekly=#weekly'() {
        given:
        calendar.getDigestEventsInRange(_, _, _, _, _) >> []
        calendar.getDigestMidWeekTomorrowEvents(_, _, _, _, _) >> []

        when:
        service.sendForUser('alice', weekly)

        then:
        0 * mail._
        user.weeklyAgendaEmailLastSentDate == null
        user.tomorrowUpdatesEmailLastSentDate == null

        where:
        weekly << [true, false]
    }

    @Unroll
    def 'opted out users are skipped: weekly=#weekly'() {
        given:
        user.weeklyAgendaEmailEnabled = !weekly
        user.tomorrowUpdatesEmailEnabled = weekly

        when:
        service.sendForUser('alice', weekly)

        then:
        0 * calendar._
        0 * mail._

        where:
        weekly << [true, false]
    }

    def 'a completed weekly delivery is not sent again'() {
        given:
        user.weeklyAgendaEmailLastSentDate = today

        when:
        service.sendForUser('alice', true)

        then:
        0 * calendar._
        0 * mail._
    }

    def 'mail failure does not record a successful delivery'() {
        given:
        calendar.getDigestEventsInRange(_, _, _, _, _) >> [eventAt('2026-11-16T10:00:00Z')]
        mail.sendWeeklyDigest(_, _, _, _, _) >> { throw new MessagingException('Unavailable') }

        when:
        service.sendForUser('alice', true)

        then:
        thrown(MessagingException)
        user.weeklyAgendaEmailLastSentDate == null
    }

    private static EventEntryDto eventAt(String time) {
        new EventEntryDto(eventEntryId: UUID.randomUUID(), eventDateTime: Instant.parse(time))
    }
}
