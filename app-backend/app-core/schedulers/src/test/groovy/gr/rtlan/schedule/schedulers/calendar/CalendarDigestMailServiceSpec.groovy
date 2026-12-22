package gr.rtlan.schedule.schedulers.calendar

import gr.rtlan.schedule.auth.dto.users.TeamMemberDto
import gr.rtlan.schedule.auth.dto.users.TeamPublicInfoDto
import gr.rtlan.schedule.auth.repository.UserTeamRepository
import gr.rtlan.schedule.calendar.dto.EventEntryDto
import jakarta.mail.Session
import jakarta.mail.internet.MimeMessage
import org.springframework.mail.javamail.JavaMailSender
import spock.lang.Specification
import spock.lang.Unroll

import java.time.Instant
import java.time.LocalDate

class CalendarDigestMailServiceSpec extends Specification {

    JavaMailSender mail = Mock()
    UserTeamRepository teams = Mock()
    def properties = new CalendarTomorrowDigestProperties()
    def service = new CalendarDigestMailService(mail, properties, teams)

    @Unroll
    def 'summary is addressed only to the subscribed user: weekly=#weekly'() {
        given:
        service.fromAddress = 'schedule@example.com'
        def teamId = UUID.randomUUID()
        teams.findActiveTeamsForUser('alice') >> [new TeamPublicInfoDto(teamId, 'Team', null, null)]
        teams.findMembersWithRole(teamId) >> [
            new TeamMemberDto('alice', 'Alice', null, null, false, null, null, null, null)
        ]
        mail.createMimeMessage() >> new MimeMessage((Session) null)
        def date = LocalDate.of(2026, 11, 10)
        def events = [new EventEntryDto(eventEntryId: UUID.randomUUID(), eventTitle: '<Event>',
            locationLabel: 'Patras', participantUsernames: ['alice'],
            eventDateTime: Instant.parse('2026-11-10T10:00:00Z'))]

        when:
        if (weekly) {
            service.sendWeeklyDigest('alice', 'alice@example.com', date, date.plusDays(6), events)
        } else {
            service.sendMidWeekTomorrowReminder('alice', 'alice@example.com', date, events)
        }

        then:
        1 * mail.send(_ as MimeMessage) >> { MimeMessage message ->
            assert message.allRecipients*.toString() == ['alice@example.com']
            def body = message.content.getBodyPart(0).content.getBodyPart(0).content
            def plain = body.getBodyPart(0).content
            def html = body.getBodyPart(1).content
            assert plain.startsWith(weekly ? '📘 Εβδομάδα' : '📘 Αύριο')
            assert plain.contains('📘 <Event>')
            assert plain.contains('📍 Τοποθεσία: Patras')
            assert plain.contains('👥 Συμμετέχοντες: Alice')
            assert html.contains('>📘 &lt;Event&gt;</a></h3>')
            assert html.contains('📍 Τοποθεσία:</span> Patras')
            assert html.contains('👥 Συμμετέχοντες:</span> Alice')
        }

        where:
        weekly << [true, false]
    }
}
