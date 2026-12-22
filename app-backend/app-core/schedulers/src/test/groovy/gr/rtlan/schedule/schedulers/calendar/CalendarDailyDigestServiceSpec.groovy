package gr.rtlan.schedule.schedulers.calendar

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser
import gr.rtlan.schedule.auth.dto.users.TeamMemberDto
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository
import gr.rtlan.schedule.auth.repository.UserTeamRepository
import gr.rtlan.schedule.calendar.api.CalendarApi
import gr.rtlan.schedule.calendar.dto.EventEntryDto
import jakarta.mail.Session
import jakarta.mail.internet.MimeMessage
import org.springframework.mail.javamail.JavaMailSender
import spock.lang.Specification
import spock.lang.Unroll

import java.time.Instant
import java.time.Clock
import java.time.ZonedDateTime

class CalendarDailyDigestServiceSpec extends Specification {

    AgendaApplicationUserRepository users = Mock()
    UserTeamRepository teams = Mock()
    CalendarApi calendar = Mock()
    JavaMailSender mail = Mock()
    CalendarDailyDigestService service = new CalendarDailyDigestService(users, teams, calendar, mail)
    def now = ZonedDateTime.parse('2026-11-09T19:00:00+02:00[Europe/Athens]')
    def user = new AgendaApplicationUser(username: 'alice', email: 'alice@example.com',
        dailyEventsEmailEnabled: true, dailyEventsEmailHour: now.hour)

    def setup() {
        service.clock = Clock.fixed(now.toInstant(), CalendarDailyDigestService.ATHENS)
        service.fromAddress = 'schedule@example.com'
        service.frontendBaseUrl = 'https://schedule.example.com'
        users.lockForDailyEventsEmail('alice') >> Optional.of(user)
    }

    @Unroll
    def 'filters past, next day and deleted events: #time / #deleted'() {
        expect:
        CalendarDailyDigestService.isUpcoming(new EventEntryDto(
            eventDateTime: time == null ? null : Instant.parse(time), markedForDeletion: deleted),
            Instant.parse('2026-11-09T17:00:00Z')) == expected

        where:
        time                   | deleted | expected
        '2026-11-09T16:00:00Z' | false   | false
        '2026-11-09T17:00:00Z' | false   | false
        '2026-11-09T18:00:00Z' | false   | true
        '2026-11-09T21:59:59Z' | false   | true
        '2026-11-09T22:00:00Z' | false   | false
        '2026-11-09T18:00:00Z' | true    | false
        null                   | false   | false
    }

    def 'does not send an email when no upcoming events remain'() {
        given:
        def teamId = UUID.randomUUID()
        teams.findActiveTeamsForUser('alice') >> [new TeamPublicInfoDto(teamId, 'Team', null, null)]
        calendar.getDigestEventsInRange(teamId, null, 'Europe/Athens', _, _) >> [
            new EventEntryDto(eventEntryId: UUID.randomUUID(), eventDateTime: now.toInstant().minusSeconds(3600))
        ]

        when:
        service.sendForUser('alice')

        then:
        0 * mail.send(_)
        user.dailyEventsEmailLastSentDate == null
    }

    def 'combines all teams, deduplicates events and sends only to the opted in user'() {
        given:
        def firstTeam = UUID.randomUUID()
        def secondTeam = UUID.randomUUID()
        def event = new EventEntryDto(eventEntryId: UUID.randomUUID(), eventTitle: '<Team event>',
            locationLabel: 'Patras & area', participantUsernames: ['alice', 'bob', 'former-member'],
            eventDateTime: now.toLocalDate().plusDays(1).atStartOfDay(CalendarDailyDigestService.ATHENS)
                .toInstant().minusSeconds(1))
        teams.findActiveTeamsForUser('alice') >> [
            new TeamPublicInfoDto(firstTeam, 'First', null, null),
            new TeamPublicInfoDto(secondTeam, 'Second', null, null)
        ]
        teams.findMembersWithRole(firstTeam) >> [
            new TeamMemberDto('alice', ' Alice <A> ', null, null, false, null, null, null, null)
        ]
        teams.findMembersWithRole(secondTeam) >> [
            new TeamMemberDto('bob', 'Bob', null, null, false, null, null, null, null)
        ]
        def message = new MimeMessage((Session) null)
        mail.createMimeMessage() >> message

        when:
        service.sendForUser('alice')

        then:
        1 * calendar.getDigestEventsInRange(firstTeam, null, 'Europe/Athens', _, _) >> [event]
        1 * calendar.getDigestEventsInRange(secondTeam, null, 'Europe/Athens', _, _) >> [event]
        1 * mail.send(_ as MimeMessage) >> { MimeMessage sent ->
            assert sent.allRecipients*.toString() == ['alice@example.com']
            def body = sent.content.getBodyPart(0).content.getBodyPart(0).content
            assert body.getBodyPart(0).content.count('<Team event>') == 1
            def plain = body.getBodyPart(0).content
            def html = body.getBodyPart(1).content
            assert plain.startsWith('📘 09/11/2026\n\n📘 23:59 — <Team event>')
            assert plain.contains('📍 Location: Patras & area')
            assert plain.contains('👥 Participants: Alice <A>, Bob, former-member')
            assert html.contains('>📘 09/11/2026</h1>')
            assert html.contains('>📘 23:59 — &lt;Team event&gt;</a></h2>')
            assert html.contains('📍 Location: Patras &amp; area')
            assert html.contains('👥 Participants: Alice &lt;A&gt;, Bob, former-member')
        }
        user.dailyEventsEmailLastSentDate == now.toLocalDate()
    }

    @Unroll
    def 'skips disabled, already delivered or rescheduled users'() {
        given:
        user.dailyEventsEmailEnabled = enabled
        user.dailyEventsEmailHour = hour
        user.dailyEventsEmailLastSentDate = sentToday ? now.toLocalDate() : null

        when:
        service.sendForUser('alice')

        then:
        0 * teams._
        0 * mail._

        where:
        enabled | hour                                                    | sentToday
        false   | 19 | false
        true    | 19 | true
        true    | 20 | false
    }
}
