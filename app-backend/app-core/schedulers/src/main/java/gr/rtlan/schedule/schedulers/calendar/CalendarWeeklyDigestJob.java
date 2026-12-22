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
public class CalendarWeeklyDigestJob {

    private final AgendaApplicationUserRepository userRepository;
    private final CalendarSubscribedDigestService digestService;

    @Scheduled(cron = "0 0 23 * * SUN", zone = "Europe/Athens")
    public void sendWeeklyDigest() {
        for (var user : userRepository.findByWeeklyAgendaEmailEnabledTrue()) {
            try {
                digestService.sendForUser(user.getUsername(), true);
            } catch (Exception ex) {
                LOG.error("Calendar weekly digest failed for user {}", user.getUsername(), ex);
            }
        }
    }
}
