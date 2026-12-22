package gr.rtlan.schedule.auth.security;

import java.io.IOException;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import gr.rtlan.schedule.auth.exceptions.JsonAuthHandlers;
import gr.rtlan.schedule.common.exceptions.ApplicationException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * After JWT authentication, enforces team-scoped authorization.
 * Module routes resolve team from the user's currently active team; team admin routes keep {teamId} in the path.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class TeamMembershipAuthorizationFilter extends OncePerRequestFilter {

    private static final Pattern TEAM_ADMIN_UUID = Pattern.compile(
        "/api/v1/teams/([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})"
    );

    private final ActiveTeamMembershipService activeTeamMembershipService;
    private final ActiveTeamContext activeTeamContext;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String method = request.getMethod();
        if (method != null && "OPTIONS".equalsIgnoreCase(method)) {
            return true;
        }
        String path = pathWithoutContext(request);
        if (path.startsWith("/actuator/")) {
            return true;
        }
        if (path.startsWith("/api/v1/auth/")) {
            return true;
        }
        if (method != null && "POST".equalsIgnoreCase(method)) {
            return path.equals("/api/v1/auth/login")
                || path.equals("/api/v1/auth/signup")
                || path.equals("/api/v1/auth/refresh")
                || path.equals("/api/v1/auth/logout");
        }
        return false;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
        throws ServletException, IOException {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            authorizePath(pathWithoutContext(request));
        } catch (ApplicationException ex) {
            JsonAuthHandlers.applicationFailure(request, response, ex);
            return;
        }
        filterChain.doFilter(request, response);
    }

    private void authorizePath(String path) {
        if (requiresActiveTeam(path)) {
            activeTeamContext.requireActiveTeamIdForCurrentUser();
            return;
        }

        Matcher teamAdminMatcher = TEAM_ADMIN_UUID.matcher(path);
        if (!teamAdminMatcher.find()) {
            return;
        }

        UUID teamId = UUID.fromString(teamAdminMatcher.group(1));

        if (path.contains("/invites/accept") || path.contains("/invites/decline")) {
            activeTeamMembershipService.requireInvitedMembershipForCurrentUser(teamId);
        } else {
            activeTeamMembershipService.requireActiveMembershipForCurrentUser(teamId);
        }
    }

    private static boolean requiresActiveTeam(String path) {
        if (path.startsWith("/api/v1/finances/")) {
            return true;
        }
        if (path.startsWith("/api/v1/shopping/")) {
            return true;
        }
        if (path.startsWith("/api/v1/notes")) {
            return true;
        }
        if (path.startsWith("/api/v1/recipes")) {
            return true;
        }
        if (path.startsWith("/api/v1/calendar")) {
            return true;
        }
        if (path.startsWith("/api/v1/targets")) {
            return true;
        }
        if (path.startsWith("/api/v1/health/daily-logs")
            || path.startsWith("/api/v1/health/targets")
            || path.startsWith("/api/v1/health/food-entries")) {
            return true;
        }
        return false;
    }

    private static String pathWithoutContext(HttpServletRequest request) {
        String uri = request.getRequestURI();
        String context = request.getContextPath();
        if (context != null && !context.isEmpty() && uri.startsWith(context)) {
            return uri.substring(context.length());
        }
        return uri;
    }
}
