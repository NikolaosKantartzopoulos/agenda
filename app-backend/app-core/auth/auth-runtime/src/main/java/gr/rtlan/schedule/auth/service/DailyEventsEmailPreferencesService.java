package gr.rtlan.schedule.auth.service;

import gr.rtlan.schedule.auth.dto.users.DailyEventsEmailPreferences;
import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DailyEventsEmailPreferencesService {

    private final AgendaApplicationUserRepository userRepository;

    @Transactional(readOnly = true)
    public DailyEventsEmailPreferences get(String username) {
        var user = userRepository.findByUsername(username)
            .orElseThrow(() -> new AuthException(AuthApplicationError.AUTH_USER_NOT_FOUND));
        return new DailyEventsEmailPreferences(user.isDailyEventsEmailEnabled(), user.getDailyEventsEmailHour());
    }

    @Transactional
    public DailyEventsEmailPreferences update(String username, DailyEventsEmailPreferences preferences) {
        var user = userRepository.lockForDailyEventsEmail(username)
            .orElseThrow(() -> new AuthException(AuthApplicationError.AUTH_USER_NOT_FOUND));
        user.setDailyEventsEmailEnabled(preferences.enabled());
        user.setDailyEventsEmailHour(preferences.hour());
        return new DailyEventsEmailPreferences(user.isDailyEventsEmailEnabled(), user.getDailyEventsEmailHour());
    }
}
