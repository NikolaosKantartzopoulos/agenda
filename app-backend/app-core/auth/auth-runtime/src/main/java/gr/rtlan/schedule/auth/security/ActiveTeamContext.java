package gr.rtlan.schedule.auth.security;

import java.time.ZoneId;
import java.util.UUID;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.web.ActiveTeamRequestAttributes;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

/**
 * Request-scoped access to the authenticated user's team and profile fields loaded at login.
 * {@link #requireActiveTeamIdForCurrentUser()} caches the resolved team id on the current HTTP request
 * so filters and {@code @ActiveTeamId} argument resolution share one database lookup per request.
 * {@link #requireCurrentUserZone()} reads timezone from the security principal (no extra query).
 */
@Service
@RequiredArgsConstructor
public class ActiveTeamContext {

    private final ActiveTeamLookupService activeTeamLookupService;

    public UUID requireActiveTeamId(String username) {
        if (username == null || username.isBlank()) {
            throw new AuthException(AuthApplicationError.AUTH_UNAUTHENTICATED);
        }
        return activeTeamLookupService.resolveActiveTeamId(username);
    }

    public UUID requireActiveTeamIdForCurrentUser() {
        UUID cached = cachedActiveTeamIdForCurrentRequest();
        if (cached != null) {
            return cached;
        }
        UUID teamId = requireActiveTeamId(requireCurrentUsername());
        cacheActiveTeamIdForCurrentRequest(teamId);
        return teamId;
    }

    public String requireCurrentUsername() {
        return requireCurrentUserContext().getUsername();
    }

    public ZoneId requireCurrentUserZone() {
        return requireCurrentUserContext().getZoneId();
    }

    public AgendaApplicationUserContext requireCurrentUserContext() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new AuthException(AuthApplicationError.AUTH_UNAUTHENTICATED);
        }
        Object principal = auth.getPrincipal();
        if (!(principal instanceof AgendaApplicationUserContext userContext)) {
            throw new AuthException(AuthApplicationError.AUTH_UNAUTHENTICATED);
        }
        return userContext;
    }

    private static UUID cachedActiveTeamIdForCurrentRequest() {
        HttpServletRequest request = currentRequest();
        if (request == null) {
            return null;
        }
        Object cached = request.getAttribute(ActiveTeamRequestAttributes.ACTIVE_TEAM_ID);
        return cached instanceof UUID uuid ? uuid : null;
    }

    private static void cacheActiveTeamIdForCurrentRequest(UUID teamId) {
        HttpServletRequest request = currentRequest();
        if (request != null) {
            request.setAttribute(ActiveTeamRequestAttributes.ACTIVE_TEAM_ID, teamId);
        }
    }

    private static HttpServletRequest currentRequest() {
        RequestAttributes attributes = RequestContextHolder.getRequestAttributes();
        if (attributes instanceof ServletRequestAttributes servletAttributes) {
            return servletAttributes.getRequest();
        }
        return null;
    }
}
