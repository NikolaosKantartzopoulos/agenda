package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import static gr.rtlan.schedule.schedulers.calendar.CalendarEmailFormatting.HEADING_PREFIX;
import static gr.rtlan.schedule.schedulers.calendar.CalendarEmailFormatting.formatParticipantNames;
import static gr.rtlan.schedule.schedulers.calendar.CalendarEmailFormatting.loadDisplayNames;

@Service
@ConditionalOnCalendarMail
@RequiredArgsConstructor
@Slf4j
public class CalendarDigestMailService {

    private static final DateTimeFormatter TIME_FORMATTER =
        DateTimeFormatter.ofPattern("dd/MM/yy, HH:mm");

    private static final Locale EL = Locale.forLanguageTag("el-GR");

    private final JavaMailSender mailSender;
    private final CalendarTomorrowDigestProperties properties;
    private final UserTeamRepository userTeamRepository;

    @Value("${spring.mail.username:}")
    private String fromAddress;

    public void sendWeeklyDigest(
        String username,
        String recipient,
        LocalDate weekStart,
        LocalDate weekEnd,
        List<EventEntryDto> events
    ) throws MessagingException {
        if (events.isEmpty()) {
            return;
        }

        ZoneId zone = CalendarDailyDigestService.ATHENS;
        Map<LocalDate, List<EventEntryDto>> byDay = groupByEventDay(events, zone);
        String rangeHeading = formatDateHeading(weekStart, zone) + " – " + formatDateHeading(weekEnd, zone);
        String subject = "Schedule — Εβδομάδα " + formatShortDate(weekStart, zone)
            + " – " + formatShortDate(weekEnd, zone);
        var displayNameByUsername = loadDisplayNames(userTeamRepository, userTeamRepository.findActiveTeamsForUser(username));

        String htmlBody = buildWeeklyHtmlBody(rangeHeading, byDay, zone, displayNameByUsername);
        String textBody = buildWeeklyTextBody(rangeHeading, byDay, zone, displayNameByUsername);
        send(recipient, subject, textBody, htmlBody, events.size(), "weekly");
    }

    public void sendMidWeekTomorrowReminder(
        String username,
        String recipient,
        LocalDate tomorrow,
        List<EventEntryDto> events
    ) throws MessagingException {
        if (events.isEmpty()) {
            return;
        }

        ZoneId zone = CalendarDailyDigestService.ATHENS;
        String dateHeading = formatDateHeading(tomorrow, zone);
        String subject = "Schedule — Αύριο " + formatShortDate(tomorrow, zone);
        var displayNameByUsername = loadDisplayNames(userTeamRepository, userTeamRepository.findActiveTeamsForUser(username));
        String sectionTitle = "Αύριο ( " + dateHeading + " ) — νέα / ενημερωμένα";

        String htmlBody = buildSingleDayHtmlBody(sectionTitle, events, zone, displayNameByUsername);
        String textBody = buildSingleDayTextBody(sectionTitle, events, zone, displayNameByUsername);
        send(recipient, subject, textBody, htmlBody, events.size(), "mid-week");
    }

    private void send(
        String recipient,
        String subject,
        String textBody,
        String htmlBody,
        int eventCount,
        String digestKind
    ) throws MessagingException {
        if (recipient == null || recipient.isBlank() || fromAddress == null || fromAddress.isBlank()) {
            throw new IllegalStateException("Calendar digest requires recipient and sender addresses");
        }

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromAddress);
        helper.setTo(recipient.trim());
        helper.setSubject(subject);
        helper.setText(textBody, htmlBody);

        mailSender.send(message);
        LOG.info(
            "Calendar {} digest sent to {} recipient(s) ({} event(s))",
            digestKind,
            1,
            eventCount
        );
    }

    static Map<LocalDate, List<EventEntryDto>> groupByEventDay(List<EventEntryDto> events, ZoneId zone) {
        return events.stream()
            .filter(event -> event.getEventDateTime() != null)
            .sorted(Comparator.comparing(EventEntryDto::getEventDateTime))
            .collect(Collectors.groupingBy(
                event -> event.getEventDateTime().atZone(zone).toLocalDate(),
                LinkedHashMap::new,
                Collectors.toList()
            ));
    }

    private String buildWeeklyHtmlBody(
        String rangeHeading,
        Map<LocalDate, List<EventEntryDto>> byDay,
        ZoneId zone,
        Map<String, String> displayNameByUsername
    ) {
        StringBuilder html = new StringBuilder();
        appendHtmlShellStart(html);
        html.append("<h1 style=\"font-size:18px;margin:0 0 8px;\">")
            .append(HEADING_PREFIX).append("Εβδομάδα</h1>");
        html.append("<p style=\"font-size:14px;color:#666;margin:0 0 16px;\">");
        html.append(escapeHtml(rangeHeading));
        html.append("</p>");

        for (Map.Entry<LocalDate, List<EventEntryDto>> entry : byDay.entrySet()) {
            appendHtmlSection(
                html,
                formatDateHeading(entry.getKey(), zone),
                entry.getValue(),
                zone,
                displayNameByUsername
            );
        }

        appendHtmlShellEnd(html);
        return html.toString();
    }

    private String buildWeeklyTextBody(
        String rangeHeading,
        Map<LocalDate, List<EventEntryDto>> byDay,
        ZoneId zone,
        Map<String, String> displayNameByUsername
    ) {
        StringBuilder text = new StringBuilder();
        text.append(HEADING_PREFIX).append("Εβδομάδα\n");
        text.append(rangeHeading).append("\n\n");

        for (Map.Entry<LocalDate, List<EventEntryDto>> entry : byDay.entrySet()) {
            appendTextSection(
                text,
                formatDateHeading(entry.getKey(), zone),
                entry.getValue(),
                zone,
                displayNameByUsername
            );
        }

        text.append("Schedule: ").append(normalizeBaseUrl(properties.getFrontendBaseUrl())).append('\n');
        return text.toString();
    }

    private String buildSingleDayHtmlBody(
        String sectionTitle,
        List<EventEntryDto> events,
        ZoneId zone,
        Map<String, String> displayNameByUsername
    ) {
        StringBuilder html = new StringBuilder();
        appendHtmlShellStart(html);
        appendHtmlSection(html, sectionTitle, sortByEventTime(events), zone, displayNameByUsername);
        appendHtmlShellEnd(html);
        return html.toString();
    }

    private String buildSingleDayTextBody(
        String sectionTitle,
        List<EventEntryDto> events,
        ZoneId zone,
        Map<String, String> displayNameByUsername
    ) {
        StringBuilder text = new StringBuilder();
        appendTextSection(text, sectionTitle, sortByEventTime(events), zone, displayNameByUsername);
        text.append("Schedule: ").append(normalizeBaseUrl(properties.getFrontendBaseUrl())).append('\n');
        return text.toString();
    }

    private void appendHtmlShellStart(StringBuilder html) {
        html.append("<!DOCTYPE html><html><head><meta charset=\"UTF-8\"></head><body ");
        html.append("style=\"font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;");
        html.append("color:#1a1a1a;background:#f5f5f5;margin:0;padding:16px;\">");
        html.append("<div style=\"max-width:640px;margin:0 auto;\">");
    }

    private void appendHtmlShellEnd(StringBuilder html) {
        html.append("<p style=\"font-size:12px;color:#666;margin-top:24px;\">");
        html.append("Sent from <a href=\"");
        html.append(escapeHtml(normalizeBaseUrl(properties.getFrontendBaseUrl())));
        html.append("\">Schedule</a></p>");
        html.append("</div></body></html>");
    }

    private void appendHtmlSection(
        StringBuilder html,
        String title,
        List<EventEntryDto> events,
        ZoneId zone,
        Map<String, String> displayNameByUsername
    ) {
        if (events.isEmpty()) {
            return;
        }
        html.append("<h2 style=\"font-size:15px;margin:16px 0 8px;border-bottom:1px solid #e0e0e0;");
        html.append("padding-bottom:6px;\">");
        html.append(HEADING_PREFIX).append(escapeHtml(title));
        html.append("</h2>");

        for (EventEntryDto event : events) {
            html.append(buildEventCardHtml(event, zone, displayNameByUsername));
        }
    }

    private String buildEventCardHtml(
        EventEntryDto event,
        ZoneId zone,
        Map<String, String> displayNameByUsername
    ) {
        String eventUrl = eventLink(event.getEventEntryId());
        String seriesUrl = event.getEventSeriesId() != null
            ? seriesLink(event.getEventSeriesId())
            : null;
        String title = event.getEventTitle() != null && !event.getEventTitle().isBlank()
            ? event.getEventTitle()
            : "Untitled event";

        StringBuilder card = new StringBuilder();
        card.append("<div style=\"background:#fff;border:1px solid #e0e0e0;border-radius:8px;");
        card.append("padding:12px 14px;margin-bottom:10px;\">");
        card.append("<h3 style=\"font-size:14px;font-weight:600;margin:0 0 6px;\">");
        card.append("<a href=\"").append(escapeHtml(eventUrl)).append("\" style=\"color:#1565c0;text-decoration:none;\">");
        card.append(HEADING_PREFIX).append(escapeHtml(title)).append("</a></h3>");

        appendHtmlLine(card, "🕒 Ώρα", formatInstant(event.getEventDateTime(), zone));

        if (event.getLocationLabel() != null && !event.getLocationLabel().isBlank()) {
            appendHtmlLine(card, "📍 Τοποθεσία", event.getLocationLabel());
        }
        if (event.getParticipantUsernames() != null && !event.getParticipantUsernames().isEmpty()) {
            appendHtmlLine(
                card,
                "👥 Συμμετέχοντες",
                formatParticipantNames(event.getParticipantUsernames(), displayNameByUsername)
            );
        }
        if (event.getNote() != null && !event.getNote().isBlank()) {
            appendHtmlLine(card, "📝 Σημείωση", truncate(event.getNote(), 280));
        }

        card.append("<div style=\"margin-top:8px;font-size:13px;\">");
        card.append("<a href=\"").append(escapeHtml(eventUrl)).append("\" style=\"color:#1565c0;\">Άνοιγμα</a>");
        if (seriesUrl != null) {
            card.append(" &middot; <a href=\"").append(escapeHtml(seriesUrl)).append("\" style=\"color:#1565c0;\">Σειρά</a>");
        }
        card.append("</div></div>");
        return card.toString();
    }

    private void appendHtmlLine(StringBuilder html, String label, String value) {
        if (value == null || value.isBlank()) {
            return;
        }
        html.append("<div style=\"font-size:14px;margin-bottom:4px;\"><span style=\"color:#666;\">");
        html.append(escapeHtml(label)).append(":</span> ");
        html.append(escapeHtml(value)).append("</div>");
    }

    private void appendTextSection(
        StringBuilder text,
        String title,
        List<EventEntryDto> events,
        ZoneId zone,
        Map<String, String> displayNameByUsername
    ) {
        if (events.isEmpty()) {
            return;
        }
        text.append(HEADING_PREFIX).append(title).append("\n\n");

        for (EventEntryDto event : events) {
            appendTextEvent(text, event, zone, displayNameByUsername);
        }
        text.append('\n');
    }

    private void appendTextEvent(
        StringBuilder text,
        EventEntryDto event,
        ZoneId zone,
        Map<String, String> displayNameByUsername
    ) {
        String title = event.getEventTitle() != null && !event.getEventTitle().isBlank()
            ? event.getEventTitle()
            : "Untitled event";
        text.append(HEADING_PREFIX).append(title).append('\n');
        text.append("  🕒 Ώρα: ").append(formatInstant(event.getEventDateTime(), zone)).append('\n');

        if (event.getLocationLabel() != null && !event.getLocationLabel().isBlank()) {
            text.append("  📍 Τοποθεσία: ").append(event.getLocationLabel()).append('\n');
        }
        if (event.getParticipantUsernames() != null && !event.getParticipantUsernames().isEmpty()) {
            text.append("  👥 Συμμετέχοντες: ")
                .append(formatParticipantNames(event.getParticipantUsernames(), displayNameByUsername))
                .append('\n');
        }
        if (event.getNote() != null && !event.getNote().isBlank()) {
            text.append("  📝 Σημείωση: ").append(truncate(event.getNote(), 280)).append('\n');
        }
        text.append("  ").append(eventLink(event.getEventEntryId())).append("\n\n");
    }

    private static List<EventEntryDto> sortByEventTime(List<EventEntryDto> events) {
        return events.stream()
            .sorted(Comparator.comparing(
                EventEntryDto::getEventDateTime,
                Comparator.nullsLast(Comparator.naturalOrder())
            ))
            .toList();
    }

    private String eventLink(UUID eventEntryId) {
        return normalizeBaseUrl(properties.getFrontendBaseUrl())
            + "/calendar/events/"
            + eventEntryId
            + "/edit";
    }

    private String seriesLink(UUID seriesId) {
        return normalizeBaseUrl(properties.getFrontendBaseUrl())
            + "/calendar/series/"
            + seriesId;
    }

    private static String normalizeBaseUrl(String baseUrl) {
        if (baseUrl == null || baseUrl.isBlank()) {
            return "https://schedule.example.com";
        }
        return baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
    }

    private static String formatDateHeading(LocalDate date, ZoneId zone) {
        return date.atStartOfDay(zone)
            .format(DateTimeFormatter.ofLocalizedDate(FormatStyle.FULL).withLocale(EL));
    }

    private static String formatShortDate(LocalDate date, ZoneId zone) {
        return date.atStartOfDay(zone)
            .format(DateTimeFormatter.ofPattern("dd/MM").withLocale(EL));
    }

    private static String formatInstant(Instant instant, ZoneId zone) {
        if (instant == null) {
            return "";
        }
        return TIME_FORMATTER.withZone(zone).format(instant);
    }

    private static String truncate(String value, int maxLength) {
        String trimmed = value.strip();
        if (trimmed.length() <= maxLength) {
            return trimmed;
        }
        return trimmed.substring(0, maxLength - 1) + "…";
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
