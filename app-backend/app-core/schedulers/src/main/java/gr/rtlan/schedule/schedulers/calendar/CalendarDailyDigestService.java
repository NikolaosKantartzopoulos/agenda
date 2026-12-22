package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import gr.rtlan.schedule.calendar.api.CalendarApi;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import static gr.rtlan.schedule.schedulers.calendar.CalendarEmailFormatting.HEADING_PREFIX;
import static gr.rtlan.schedule.schedulers.calendar.CalendarEmailFormatting.formatParticipantNames;
import static gr.rtlan.schedule.schedulers.calendar.CalendarEmailFormatting.loadDisplayNames;

@Service
@ConditionalOnCalendarMail
@RequiredArgsConstructor
public class CalendarDailyDigestService {

    static final ZoneId ATHENS = ZoneId.of("Europe/Athens");
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm").withZone(ATHENS);
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final AgendaApplicationUserRepository userRepository;
    private final UserTeamRepository userTeamRepository;
    private final CalendarApi calendarApi;
    private final JavaMailSender mailSender;
    private Clock clock = Clock.system(ATHENS);

    @Value("${spring.mail.username:}")
    private String fromAddress;

    @Value("${app.calendar.tomorrow-digest.frontend-base-url:http://127.0.0.1:31410}")
    private String frontendBaseUrl;

    // Serialize delivery per user, including across instances and Athens' repeated DST hour.
    @Transactional(rollbackFor = Exception.class)
    public void sendForUser(String username) throws MessagingException {
        var user = userRepository.lockForDailyEventsEmail(username).orElse(null);
        ZonedDateTime now = ZonedDateTime.now(clock);
        var today = now.toLocalDate();
        if (user == null || !user.isDailyEventsEmailEnabled()
            || user.getDailyEventsEmailHour() != now.getHour()
            || today.equals(user.getDailyEventsEmailLastSentDate())
            || user.getEmail() == null || user.getEmail().isBlank()
            || fromAddress == null || fromAddress.isBlank()) {
            return;
        }

        Map<UUID, EventEntryDto> eventsById = new LinkedHashMap<>();
        var teams = userTeamRepository.findActiveTeamsForUser(username);
        for (var team : teams) {
            for (var event : calendarApi.getDigestEventsInRange(team.teamId(), null, ATHENS.getId(), today, today)) {
                eventsById.putIfAbsent(event.getEventEntryId(), event);
            }
        }
        // Use the current time after gathering events, rather than the scheduled hour.
        Instant cutoff = clock.instant();
        var events = eventsById.values().stream()
            .filter(event -> isUpcoming(event, cutoff))
            .sorted(Comparator.comparing(EventEntryDto::getEventDateTime))
            .toList();
        if (events.isEmpty()) {
            return;
        }

        var displayNames = loadDisplayNames(userTeamRepository, teams);
        String heading = HEADING_PREFIX + DATE.format(today);
        StringBuilder text = new StringBuilder(heading).append("\n\n");
        StringBuilder html = new StringBuilder("<h1 style=\"font-size:18px;margin:0 0 12px;\">")
            .append(heading).append("</h1>");
        String baseUrl = frontendBaseUrl.replaceAll("/+$", "");
        for (var event : events) {
            String title = event.getEventTitle() == null || event.getEventTitle().isBlank()
                ? "Untitled event" : event.getEventTitle();
            String line = HEADING_PREFIX + TIME.format(event.getEventDateTime()) + " — " + title;
            String url = baseUrl + "/calendar/events/" + event.getEventEntryId() + "/edit";
            text.append(line).append('\n');
            html.append("<h2 style=\"font-size:15px;margin:12px 0 4px;\"><a href=\"")
                .append(escape(url)).append("\">")
                .append(escape(line)).append("</a></h2>");
            if (event.getLocationLabel() != null && !event.getLocationLabel().isBlank()) {
                appendDetail(text, html, "📍 Location", event.getLocationLabel());
            }
            if (event.getParticipantUsernames() != null && !event.getParticipantUsernames().isEmpty()) {
                appendDetail(text, html, "👥 Participants",
                    formatParticipantNames(event.getParticipantUsernames(), displayNames));
            }
            text.append(url).append("\n\n");
        }
        var message = mailSender.createMimeMessage();
        var helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromAddress);
        helper.setTo(user.getEmail().trim());
        helper.setSubject("Schedule — Today's events " + DATE.format(today));
        helper.setText(text.toString(), html.toString());
        mailSender.send(message);
        user.setDailyEventsEmailLastSentDate(today);
    }

    static boolean isUpcoming(EventEntryDto event, Instant cutoff) {
        return !event.isMarkedForDeletion() && event.getEventDateTime() != null
            && event.getEventDateTime().isAfter(cutoff)
            && event.getEventDateTime().atZone(ATHENS).toLocalDate().equals(cutoff.atZone(ATHENS).toLocalDate());
    }

    private static void appendDetail(StringBuilder text, StringBuilder html, String label, String value) {
        text.append(label).append(": ").append(value).append('\n');
        html.append("<p style=\"font-size:14px;margin:0 0 4px;\">")
            .append(escape(label)).append(": ").append(escape(value)).append("</p>");
    }

    private static String escape(String value) {
        return value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace("\"", "&quot;").replace("'", "&#39;");
    }
}
