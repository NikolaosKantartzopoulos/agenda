package gr.rtlan.schedule.schedulers.auth;

import gr.rtlan.schedule.auth.service.RefreshTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Periodically deletes revoked and expired rows from {@code auth_refresh_tokens}.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RefreshTokenCleanupJob {

    private final RefreshTokenService refreshTokenService;

    /** Daily at 04:30 UTC — after calendar rollover, low-traffic window. */
    @Scheduled(cron = "0 30 4 * * ?", zone = "UTC")
    public void purgeStaleRefreshTokens() {
        try {
            int removed = refreshTokenService.purgeExpired();
            if (removed > 0) {
                LOG.info("Refresh token cleanup job finished: removed {} row(s)", removed);
            }
        } catch (Exception ex) {
            LOG.error("Refresh token cleanup job failed", ex);
        }
    }
}
