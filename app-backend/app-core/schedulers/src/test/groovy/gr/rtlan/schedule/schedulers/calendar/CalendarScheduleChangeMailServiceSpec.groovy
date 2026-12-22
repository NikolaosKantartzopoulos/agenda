package gr.rtlan.schedule.schedulers.calendar

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser
import gr.rtlan.schedule.auth.dto.users.TeamMemberDto
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository
import gr.rtlan.schedule.auth.repository.UserTeamRepository
import gr.rtlan.schedule.calendar.notice.CalendarScheduleChangeNotice
import gr.rtlan.schedule.common.enums.MembershipStatus
import jakarta.mail.Session
import jakarta.mail.internet.MimeMessage
import org.springframework.mail.javamail.JavaMailSender
import spock.lang.Specification
import spock.lang.Unroll

import java.time.Instant

class CalendarScheduleChangeMailServiceSpec extends Specification {

    JavaMailSender mail = Mock()
    UserTeamRepository teams = Mock()
    AgendaApplicationUserRepository users = Mock()
    def service = new CalendarScheduleChangeMailService(mail, teams, users)
    def teamId = UUID.randomUUID()

    def setup() {
        service.fromAddress = 'schedule@example.com'
    }

    @Unroll
    def 'each immediate email respects its own subscription: created=#created'() {
        given:
        def members = [member('actor'), member('newOnly'), member('changesOnly'), member('neither'),
            member('removed', MembershipStatus.REMOVED), member('invited', MembershipStatus.INVITED)]
        teams.findMembersWithRole(teamId) >> members
        users.findAllById(['newOnly', 'changesOnly', 'neither']) >> [
            new AgendaApplicationUser(username: 'newOnly', newEventEmailEnabled: true),
            new AgendaApplicationUser(username: 'changesOnly', scheduleChangeEmailEnabled: true),
            new AgendaApplicationUser(username: 'neither')
        ]
        mail.createMimeMessage() >> new MimeMessage((Session) null)

        when:
        service.send(notice(created))

        then:
        1 * mail.send(_ as MimeMessage) >> { MimeMessage message ->
            assert message.allRecipients*.toString() == [expected + '@example.com']
            def body = message.content.getBodyPart(0).content.getBodyPart(0).content
            def plain = body.getBodyPart(0).content
            def html = body.getBodyPart(1).content
            def heading = created ? '📘 Νέο γεγονός' : '📘 Αλλαγή ώρας'
            assert plain.startsWith(heading)
            assert plain.contains('Display actor')
            assert plain.contains('📘 Event')
            assert plain.contains('📍 Τοποθεσία: Patras')
            assert html.contains(">${heading}</h1>")
            assert html.contains('>Display actor ')
            assert html.contains('>📘 Event</h2>')
            assert html.contains('📍 Τοποθεσία:</span> Patras')
        }

        where:
        created | expected
        true    | 'newOnly'
        false   | 'changesOnly'
    }

    def 'no opted in recipients means no email'() {
        given:
        teams.findMembersWithRole(teamId) >> [member('neither')]
        users.findAllById(['neither']) >> [new AgendaApplicationUser(username: 'neither')]

        when:
        service.send(notice(true))

        then:
        0 * mail.send(_)
        0 * mail.createMimeMessage()
    }

    private CalendarScheduleChangeNotice notice(boolean created) {
        new CalendarScheduleChangeNotice(teamId, UUID.randomUUID(), 'Event', 'Patras', 'actor',
            null, null, Instant.parse('2026-11-10T10:00:00Z'), null, created)
    }

    private static TeamMemberDto member(String username, MembershipStatus status = MembershipStatus.ACTIVE) {
        new TeamMemberDto(username, 'Display ' + username, username + '@example.com', 'Europe/Athens', false,
            null, status, null, null)
    }
}
