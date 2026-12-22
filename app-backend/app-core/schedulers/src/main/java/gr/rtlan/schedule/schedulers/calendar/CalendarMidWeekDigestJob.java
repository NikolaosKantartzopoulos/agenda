package gr.rtlan.schedule.schedulers.calendar;

import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnCalendarMail
@RequiredArgsConstructor
@Slf4j
public class CalendarMidWeekDigestJob {

    private final AgendaApplicationUserRepository userRepository;
    private final CalendarSubscribedDigestService digestService;

    @Scheduled(cron = "0 0 23 * * MON-SAT", zone = "Europe/Athens")
    public void sendMidWeekTomorrowReminder() {
        for (var user : userRepository.findByTomorrowUpdatesEmailEnabledTrue()) {
            try {
                digestService.sendForUser(user.getUsername(), false);
            } catch (Exception ex) {
                LOG.error("Calendar tomorrow digest failed for user {}", user.getUsername(), ex);
            }
        }
    }
}
