package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.ZonedDateTime;

@Service
@ConditionalOnCalendarMail
@RequiredArgsConstructor
@Slf4j
public class CalendarDailyDigestJob {

    private final AgendaApplicationUserRepository userRepository;
    private final CalendarDailyDigestService digestService;

    @Scheduled(cron = "0 0 * * * *", zone = "Europe/Athens")
    public void sendDailyDigests() {
        int hour = ZonedDateTime.now(CalendarDailyDigestService.ATHENS).getHour();
        var users = userRepository.findByDailyEventsEmailEnabledTrueAndDailyEventsEmailHour(hour);
        for (var user : users) {
            try {
                digestService.sendForUser(user.getUsername());
            } catch (Exception ex) {
                LOG.error("Daily events email failed for user {}", user.getUsername(), ex);
            }
        }
    }
}
