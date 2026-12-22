package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.auth.repository.UserTeamRepository;
import gr.rtlan.schedule.calendar.api.CalendarApi;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
@ConditionalOnCalendarMail
@RequiredArgsConstructor
public class CalendarSubscribedDigestService {

    private final AgendaApplicationUserRepository userRepository;
    private final UserTeamRepository userTeamRepository;
    private final CalendarApi calendarApi;
    private final CalendarDigestMailService mailService;
    private Clock clock = Clock.system(CalendarDailyDigestService.ATHENS);

    @Transactional(rollbackFor = Exception.class)
    public void sendForUser(String username, boolean weekly) throws MessagingException {
        var user = userRepository.lockForDailyEventsEmail(username).orElse(null);
        if (user == null || user.getEmail() == null || user.getEmail().isBlank()) {
            return;
        }
        boolean subscribed = weekly ? user.isWeeklyAgendaEmailEnabled() : user.isTomorrowUpdatesEmailEnabled();
        LocalDate today = LocalDate.now(clock);
        var lastSent = weekly ? user.getWeeklyAgendaEmailLastSentDate() : user.getTomorrowUpdatesEmailLastSentDate();
        if (!subscribed || today.equals(lastSent)) {
            return;
        }
        var zone = CalendarDailyDigestService.ATHENS;
        var start = weekly ? today.with(TemporalAdjusters.next(DayOfWeek.MONDAY)) : today.plusDays(1);
        var end = weekly ? start.plusDays(6) : start;
        var modifiedAfter = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.SUNDAY))
            .atTime(LocalTime.of(23, 0)).atZone(zone).toInstant();
        Map<UUID, EventEntryDto> eventsById = new LinkedHashMap<>();
        for (var team : userTeamRepository.findActiveTeamsForUser(username)) {
            var teamEvents = weekly
                ? calendarApi.getDigestEventsInRange(team.teamId(), null, zone.getId(), start, end)
                : calendarApi.getDigestMidWeekTomorrowEvents(team.teamId(), null, zone.getId(), start, modifiedAfter);
            for (var event : teamEvents) {
                if (!event.isMarkedForDeletion() && event.getEventDateTime() != null) {
                    eventsById.putIfAbsent(event.getEventEntryId(), event);
                }
            }
        }
        var events = eventsById.values().stream()
            .sorted(Comparator.comparing(EventEntryDto::getEventDateTime)).toList();
        if (events.isEmpty()) {
            return;
        }
        if (weekly) {
            mailService.sendWeeklyDigest(username, user.getEmail(), start, end, events);
            user.setWeeklyAgendaEmailLastSentDate(today);
        } else {
            mailService.sendMidWeekTomorrowReminder(username, user.getEmail(), start, events);
            user.setTomorrowUpdatesEmailLastSentDate(today);
        }
    }
}
