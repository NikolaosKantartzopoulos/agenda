package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.auth.dto.users.TeamMemberDto;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import gr.rtlan.schedule.calendar.notice.CalendarScheduleChangeNotice;
import gr.rtlan.schedule.common.enums.MembershipStatus;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import static gr.rtlan.schedule.schedulers.calendar.CalendarEmailFormatting.HEADING_PREFIX;

@Service
@ConditionalOnCalendarMail
@RequiredArgsConstructor
@Slf4j
public class CalendarScheduleChangeMailService {

    private static final DateTimeFormatter TIME_FORMATTER =
        DateTimeFormatter.ofPattern("dd/MM/yy, HH:mm");

    private static final ZoneId ATHENS = ZoneId.of("Europe/Athens");

    private final JavaMailSender mailSender;
    private final UserTeamRepository userTeamRepository;
    private final AgendaApplicationUserRepository userRepository;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    public void send(CalendarScheduleChangeNotice notice) throws MessagingException {
        List<TeamMemberDto> members = userTeamRepository.findMembersWithRole(notice.teamId());
        var candidates = members.stream()
            .filter(member -> member.status() == MembershipStatus.ACTIVE)
            .filter(member -> !member.username().equals(notice.actorUsername()))
            .toList();
        var subscribedUsernames = userRepository.findAllById(candidates.stream().map(TeamMemberDto::username).toList())
            .stream()
            .filter(user -> notice.created() ? user.isNewEventEmailEnabled() : user.isScheduleChangeEmailEnabled())
            .map(user -> user.getUsername())
            .collect(Collectors.toSet());
        List<String> recipients = recipientAddresses(candidates.stream()
            .filter(member -> subscribedUsernames.contains(member.username()))
            .toList(), notice.actorUsername());
        if (recipients.isEmpty()) {
            LOG.info(
                "Calendar schedule-change mail skipped: no other members with an email (event {})",
                notice.eventEntryId()
            );
            return;
        }

        if (fromAddress == null || fromAddress.isBlank()) {
            LOG.warn("Calendar schedule-change mail skipped: spring.mail.username is not set");
            return;
        }

        String actor = actorLabel(members, notice.actorUsername());
        String title = eventTitle(notice);
        String heading = HEADING_PREFIX + (notice.created() ? "Νέο γεγονός" : "Αλλαγή ώρας");
        String subject = notice.created()
            ? "Schedule — Νέο γεγονός: " + title
            : "Schedule — Αλλαγή ώρας: " + title;
        String textBody = buildTextBody(notice, actor, heading, title, ATHENS);
        String htmlBody = buildHtmlBody(notice, actor, heading, title, ATHENS);

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromAddress);
        helper.setTo(recipients.toArray(String[]::new));
        helper.setSubject(subject);
        helper.setText(textBody, htmlBody);

        mailSender.send(message);
        LOG.info(
            "Calendar schedule-change mail sent to {} recipient(s) for event {}",
            recipients.size(),
            notice.eventEntryId()
        );
    }

    static List<String> recipientAddresses(List<TeamMemberDto> members, String actorUsername) {
        Map<String, String> byAddress = new LinkedHashMap<>();
        members.stream()
            .filter(member -> member.status() == MembershipStatus.ACTIVE)
            .filter(member -> actorUsername == null || !actorUsername.equals(member.username()))
            .map(TeamMemberDto::email)
            .filter(Objects::nonNull)
            .map(String::trim)
            .filter(address -> !address.isBlank())
            .forEach(address -> byAddress.putIfAbsent(address.toLowerCase(Locale.ROOT), address));
        return List.copyOf(byAddress.values());
    }

    private static String actorLabel(List<TeamMemberDto> members, String actorUsername) {
        if (actorUsername == null || actorUsername.isBlank()) {
            return "Κάποιος";
        }
        return members.stream()
            .filter(member -> actorUsername.equals(member.username()))
            .map(TeamMemberDto::displayName)
            .filter(name -> name != null && !name.isBlank())
            .map(String::trim)
            .findFirst()
            .orElse(actorUsername);
    }

    private static String eventTitle(CalendarScheduleChangeNotice notice) {
        if (notice.eventTitle() == null || notice.eventTitle().isBlank()) {
            return "Χωρίς τίτλο";
        }
        return notice.eventTitle().trim().replaceAll("[\\r\\n]+", " ");
    }

    private static String buildTextBody(
        CalendarScheduleChangeNotice notice,
        String actor,
        String heading,
        String title,
        ZoneId zone
    ) {
        StringBuilder text = new StringBuilder();
        text.append(heading).append("\n\n");
        text.append(actor).append(notice.created()
            ? " πρόσθεσε ένα γεγονός."
            : " άλλαξε την ώρα ενός γεγονότος.").append("\n\n");
        text.append(HEADING_PREFIX).append(title).append('\n');
        if (notice.created()) {
            text.append("🕒 Ώρα: ").append(formatRange(notice.start(), notice.end(), zone)).append('\n');
        } else {
            text.append("🕒 Πριν: ")
                .append(formatRange(notice.previousStart(), notice.previousEnd(), zone))
                .append('\n');
            text.append("🕒 Τώρα: ")
                .append(formatRange(notice.start(), notice.end(), zone))
                .append('\n');
        }
        if (notice.locationLabel() != null && !notice.locationLabel().isBlank()) {
            text.append("📍 Τοποθεσία: ").append(notice.locationLabel().trim()).append('\n');
        }
        return text.toString();
    }

    private static String buildHtmlBody(
        CalendarScheduleChangeNotice notice,
        String actor,
        String heading,
        String title,
        ZoneId zone
    ) {
        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html><html><head><meta charset=\"UTF-8\"></head><body ");
        html.append("style=\"font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;");
        html.append("color:#1a1a1a;background:#f5f5f5;margin:0;padding:16px;\">");
        html.append("<div style=\"max-width:640px;margin:0 auto;background:#fff;padding:20px;\">");
        html.append("<h1 style=\"font-size:18px;margin:0 0 8px;\">");
        html.append(heading);
        html.append("</h1>");
        html.append("<p style=\"font-size:14px;margin:0 0 16px;\">");
        html.append(escapeHtml(actor));
        html.append(notice.created()
            ? " πρόσθεσε ένα γεγονός."
            : " άλλαξε την ώρα ενός γεγονότος.");
        html.append("</p>");
        html.append("<h2 style=\"font-size:15px;margin:0 0 8px;\">");
        html.append(HEADING_PREFIX).append(escapeHtml(title));
        html.append("</h2>");
        if (notice.created()) {
            appendHtmlLine(html, "🕒 Ώρα", formatRange(notice.start(), notice.end(), zone));
        } else {
            appendHtmlLine(html, "🕒 Πριν", formatRange(notice.previousStart(), notice.previousEnd(), zone));
            appendHtmlLine(html, "🕒 Τώρα", formatRange(notice.start(), notice.end(), zone));
        }
        if (notice.locationLabel() != null && !notice.locationLabel().isBlank()) {
            appendHtmlLine(html, "📍 Τοποθεσία", notice.locationLabel().trim());
        }
        html.append("</div></body></html>");
        return html.toString();
    }

    private static void appendHtmlLine(StringBuilder html, String label, String value) {
        html.append("<div style=\"font-size:14px;margin:0 0 4px;\"><span style=\"color:#666;\">");
        html.append(escapeHtml(label)).append(":</span> ");
        html.append(escapeHtml(value)).append("</div>");
    }

    private static String formatRange(Instant start, Instant end, ZoneId zone) {
        String startText = formatInstant(start, zone);
        if (end == null) {
            return startText;
        }
        return startText + " – " + formatInstant(end, zone);
    }

    private static String formatInstant(Instant instant, ZoneId zone) {
        if (instant == null) {
            return "";
        }
        return TIME_FORMATTER.withZone(zone).format(instant);
    }

    private static String escapeHtml(String value) {
        if (value == null) {
            return "";
        }
        return value
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;");
    }
}
