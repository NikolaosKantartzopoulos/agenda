package gr.rtlan.schedule.auth.config;

import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;

import gr.rtlan.schedule.auth.exceptions.JsonAuthHandlers;

/**
 * Limits POST /api/v1/auth/login and /refresh by client IP to slow brute force and refresh storms.
 */
@Component
public class AuthRateLimitFilter extends OncePerRequestFilter {

    private final int loginMaxAttempts;
    private final int refreshMaxAttempts;
    private final Cache<String, AtomicInteger> loginAttempts;
    private final Cache<String, AtomicInteger> refreshAttempts;

    public AuthRateLimitFilter(
        @Value("${app.auth.rate-limit.login-max-attempts:10}") int loginMaxAttempts,
        @Value("${app.auth.rate-limit.refresh-max-attempts:60}") int refreshMaxAttempts,
        @Value("${app.auth.rate-limit.window-minutes:15}") int windowMinutes
    ) {
        this.loginMaxAttempts = loginMaxAttempts;
        this.refreshMaxAttempts = refreshMaxAttempts;
        Duration window = Duration.ofMinutes(Math.max(1, windowMinutes));
        this.loginAttempts = Caffeine.newBuilder()
            .expireAfterWrite(window)
            .maximumSize(10_000)
            .build();
        this.refreshAttempts = Caffeine.newBuilder()
            .expireAfterWrite(window)
            .maximumSize(10_000)
            .build();
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (!"POST".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        String path = request.getRequestURI();
        return !(path.equals("/api/v1/auth/login") || path.equals("/api/v1/auth/refresh"));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
        throws ServletException, IOException {

        String path = request.getRequestURI();
        String clientKey = clientKey(request);
        boolean isLogin = path.equals("/api/v1/auth/login");
        Cache<String, AtomicInteger> cache = isLogin ? loginAttempts : refreshAttempts;
        int max = isLogin ? loginMaxAttempts : refreshMaxAttempts;

        int attempts = cache.get(clientKey, ignored -> new AtomicInteger(0)).incrementAndGet();
        if (attempts > max) {
            JsonAuthHandlers.writeFailure(request, response, HttpStatus.TOO_MANY_REQUESTS, "auth_rate_limited",
                "Too many authentication attempts. Try again later.", null);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private static String clientKey(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        String remote = request.getRemoteAddr();
        return remote != null ? remote : "unknown";
    }

}
