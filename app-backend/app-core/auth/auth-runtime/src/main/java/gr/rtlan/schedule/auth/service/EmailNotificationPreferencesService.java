package gr.rtlan.schedule.auth.service;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.dto.users.EmailNotificationPreferences;
import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EmailNotificationPreferencesService {

    private final AgendaApplicationUserRepository userRepository;

    @Transactional(readOnly = true)
    public EmailNotificationPreferences get(String username) {
        return preferences(userRepository.findByUsername(username)
            .orElseThrow(() -> new AuthException(AuthApplicationError.AUTH_USER_NOT_FOUND)));
    }

    @Transactional
    public EmailNotificationPreferences update(String username, EmailNotificationPreferences body) {
        var user = userRepository.lockForDailyEventsEmail(username)
            .orElseThrow(() -> new AuthException(AuthApplicationError.AUTH_USER_NOT_FOUND));
        user.setNewEventEmailEnabled(body.newEventEmailEnabled());
        user.setScheduleChangeEmailEnabled(body.scheduleChangeEmailEnabled());
        user.setWeeklyAgendaEmailEnabled(body.weeklyAgendaEmailEnabled());
        user.setTomorrowUpdatesEmailEnabled(body.tomorrowUpdatesEmailEnabled());
        user.setDailyEventsEmailEnabled(body.dailyEventsEmailEnabled());
        user.setDailyEventsEmailHour(body.dailyEventsEmailHour());
        return preferences(user);
    }

    private static EmailNotificationPreferences preferences(AgendaApplicationUser user) {
        return new EmailNotificationPreferences(user.isNewEventEmailEnabled(), user.isScheduleChangeEmailEnabled(),
            user.isWeeklyAgendaEmailEnabled(), user.isTomorrowUpdatesEmailEnabled(),
            user.isDailyEventsEmailEnabled(), user.getDailyEventsEmailHour());
    }
}
