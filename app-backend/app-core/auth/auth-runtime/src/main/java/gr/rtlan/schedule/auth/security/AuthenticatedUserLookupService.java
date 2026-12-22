package gr.rtlan.schedule.auth.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository;
import gr.rtlan.schedule.auth.web.AuthenticatedUserRequestAttributes;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;

/**
 * Resolves the authenticated user at most once per HTTP request — reuses the security
 * principal or a request-scoped cache before hitting the database.
 */
@Service
@RequiredArgsConstructor
public class AuthenticatedUserLookupService {

    private final AgendaApplicationUserRepository userRepository;

    public AgendaApplicationUser requireByUsername(String username) {
        if (username == null || username.isBlank()) {
            throw new AuthException(AuthApplicationError.AUTH_UNAUTHENTICATED);
        }

        AgendaApplicationUser cached = cachedForCurrentRequest(username);
        if (cached != null) {
            return cached;
        }

        AgendaApplicationUser fromSecurity = fromSecurityContext(username);
        if (fromSecurity != null) {
            cacheForCurrentRequest(fromSecurity);
            return fromSecurity;
        }

        AgendaApplicationUser loaded = userRepository.findWithActiveTeamByUsername(username)
            .orElseThrow(() -> new AuthException(AuthApplicationError.AUTH_USER_NOT_FOUND));
        cacheForCurrentRequest(loaded);
        return loaded;
    }

    private static AgendaApplicationUser fromSecurityContext(String username) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return null;
        }
        Object principal = auth.getPrincipal();
        if (!(principal instanceof AgendaApplicationUserContext userContext)) {
            return null;
        }
        if (!username.equals(userContext.getUsername())) {
            return null;
        }
        return userContext.getAgendaApplicationUser();
    }

    private static AgendaApplicationUser cachedForCurrentRequest(String username) {
        HttpServletRequest request = currentRequest();
        if (request == null) {
            return null;
        }
        Object cached = request.getAttribute(AuthenticatedUserRequestAttributes.AUTHENTICATED_USER);
        if (cached instanceof AgendaApplicationUser user && username.equals(user.getUsername())) {
            return user;
        }
        return null;
    }

    private static void cacheForCurrentRequest(AgendaApplicationUser user) {
        HttpServletRequest request = currentRequest();
        if (request != null) {
            request.setAttribute(AuthenticatedUserRequestAttributes.AUTHENTICATED_USER, user);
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
