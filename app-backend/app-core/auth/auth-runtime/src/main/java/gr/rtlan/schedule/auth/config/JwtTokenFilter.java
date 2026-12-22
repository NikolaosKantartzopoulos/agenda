package gr.rtlan.schedule.auth.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.metrics.UserRequestMetricsFilter;
import gr.rtlan.schedule.auth.service.AgendaApplicationUserDetailsService;
import gr.rtlan.schedule.auth.service.JwtTokenService;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.io.IOException;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtTokenFilter extends OncePerRequestFilter {

    private final AuthCookieResolver authCookieResolver;
    private final JwtTokenService jwtTokenService;
    private final AgendaApplicationUserDetailsService uds;

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
        throws ServletException, IOException {

        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            tryAuthenticateFromRequest(req);
        }

        attachMetricsUser(req);
        chain.doFilter(req, res);
    }

    private void tryAuthenticateFromRequest(HttpServletRequest req) {
        String token = authCookieResolver.resolveAccessToken(req);
        if (token == null) {
            return;
        }

        try {
            String username = jwtTokenService.parseAndValidate(token).getSubject();
            if (username != null) {
                authenticateUserInContext(req, username);
            } else {
                LOG.debug("JWT subject missing for path={}", req.getRequestURI());
            }
        } catch (AuthException e) {
            LOG.debug("JWT rejected on path={}: {}", req.getRequestURI(), e.getMessage());
        } catch (UsernameNotFoundException e) {
            LOG.debug("JWT user not found on path={}: {}", req.getRequestURI(), e.getMessage());
        } catch (Exception e) {
            LOG.debug("JWT processing error on path={}", req.getRequestURI(), e);
        }
    }

    private void authenticateUserInContext(HttpServletRequest req, String username) {
        UserDetails user = uds.loadUserByUsername(username);
        var auth = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
        auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(req));
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    private static void attachMetricsUser(HttpServletRequest req) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null
            || !auth.isAuthenticated()
            || auth instanceof AnonymousAuthenticationToken) {
            return;
        }
        String name = auth.getName();
        if (name != null && !name.isBlank()) {
            req.setAttribute(UserRequestMetricsFilter.REQUEST_USER, name);
        }
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        // Skip CORS preflights
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) return true;

        // Only skip truly public auth endpoints
        final String requestPath = request.getRequestURI();
        final String requestMethod = request.getMethod();

        // public POSTs
        if ("POST".equalsIgnoreCase(requestMethod)) {
            return requestPath.equals("/api/v1/auth/login")
                || requestPath.equals("/api/v1/auth/signup")
                || requestPath.equals("/api/v1/auth/refresh")
                || requestPath.equals("/api/v1/auth/logout");
        }

        return false; // everything else gets filtered (including /api/v1/auth/me/theme [PATCH])
    }
}
