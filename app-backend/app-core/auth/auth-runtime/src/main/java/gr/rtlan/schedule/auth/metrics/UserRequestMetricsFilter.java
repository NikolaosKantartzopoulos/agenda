package gr.rtlan.schedule.auth.metrics;

import java.io.IOException;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Tags;
import lombok.RequiredArgsConstructor;

/**
 * Counts completed {@code /api/v1/...} requests with tags: user, module, method, kind (read|write), status.
 * Exported as Prometheus metric {@code schedule_http_requests_total}.
 */
@RequiredArgsConstructor
public class UserRequestMetricsFilter extends OncePerRequestFilter {

    public static final String METRIC_NAME = "schedule.http.requests";

    /** Set by {@link gr.rtlan.schedule.auth.config.JwtTokenFilter} for reliable per-request attribution. */
    public static final String REQUEST_USER = "schedule.metrics.user";

    private static final Pattern API_MODULE = Pattern.compile("^/api/v1/([^/]+)");

    private final MeterRegistry meterRegistry;
    private final boolean enabled;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (!enabled) {
            return true;
        }
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        String path = request.getRequestURI();
        return path == null || !path.startsWith("/api/v1/");
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        try {
            filterChain.doFilter(request, response);
        } finally {
            record(request, response);
        }
    }

    private void record(HttpServletRequest request, HttpServletResponse response) {
        String path = request.getRequestURI();
        String module = resolveModule(path);
        String method = request.getMethod() != null ? request.getMethod() : "UNKNOWN";
        String status = String.valueOf(response.getStatus());
        String user = resolveUsername(request);
        String kind = resolveKind(method);

        meterRegistry.counter(
            METRIC_NAME,
            Tags.of("user", user, "module", module, "method", method, "kind", kind, "status", status)
        ).increment();
    }

    private static String resolveKind(String method) {
        return switch (method.toUpperCase()) {
            case "GET", "HEAD" -> "read";
            case "POST", "PUT", "PATCH", "DELETE" -> "write";
            default -> "other";
        };
    }

    private static String resolveModule(String path) {
        if (path == null) {
            return "unknown";
        }
        Matcher matcher = API_MODULE.matcher(path);
        return matcher.find() ? matcher.group(1) : "unknown";
    }

    private static String resolveUsername(HttpServletRequest request) {
        Object attr = request.getAttribute(REQUEST_USER);
        if (attr instanceof String username && !username.isBlank()) {
            return username;
        }
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null
            && auth.isAuthenticated()
            && !(auth instanceof AnonymousAuthenticationToken)) {
            String name = auth.getName();
            if (name != null && !name.isBlank()) {
                return name;
            }
        }
        return "anonymous";
    }
}
