package gr.rtlan.schedule.auth.config;

import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.service.JwtTokenService;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.function.Predicate;

/**
 * Reads auth tokens from the {@code Authorization} header or configured HTTP-only cookies.
 * <p>
 * Cross-deployment isolation uses per-instance {@code security.jwt.issuer}/{@code audience} (and secret):
 * cookies from another deployment fail validation and are skipped.
 * <p>
 * When the browser sends duplicate names (host-only leftover + domain cookie), the newest {@code iat} wins
 * so a revoked stale JWT is not preferred over a later login/rotation cookie.
 */
@Component
@RequiredArgsConstructor
public class AuthCookieResolver {

    private final AuthCookieProperties cookieProperties;
    private final JwtTokenService jwtTokenService;

    public String resolveAccessToken(HttpServletRequest req) {
        String bearer = bearerFromHeader(req);
        if (bearer != null && !bearer.isBlank()) {
            return bearer;
        }
        return cookieToken(req, cookieProperties.getAccessTokenName(), value -> !value.isBlank());
    }

    public String resolveRefreshToken(HttpServletRequest req) {
        return cookieToken(req, cookieProperties.getRefreshTokenName(), value -> !value.isBlank());
    }

    private String cookieToken(HttpServletRequest req, String cookieName, Predicate<String> valueUsable) {
        Cookie[] cookies = req.getCookies();
        if (cookies == null) {
            return null;
        }

        List<Candidate> candidates = new ArrayList<>();
        for (Cookie cookie : cookies) {
            if (!cookieName.equals(cookie.getName())) {
                continue;
            }
            String value = cookie.getValue();
            if (value == null || !valueUsable.test(value)) {
                continue;
            }
            Instant issuedAt = issuedAtIfValid(value);
            if (issuedAt == null) {
                continue;
            }
            candidates.add(new Candidate(value, issuedAt));
        }

        if (candidates.isEmpty()) {
            return null;
        }
        // Duplicate-cookie diagnostics (re-enable with rawCount in the loop):
        // LOG.warn("cookie '{}': rawCount={} usable={} — choosing newest iat", cookieName, rawCount, candidates.size());
        Candidate best = null;
        for (Candidate candidate : candidates) {
            if (best == null || candidate.issuedAt().isAfter(best.issuedAt())) {
                best = candidate;
            }
        }
        return best == null ? null : best.value();
    }

    private Instant issuedAtIfValid(String value) {
        try {
            Claims claims = jwtTokenService.parseAndValidate(value);
            Date issuedAt = claims.getIssuedAt();
            return issuedAt == null ? Instant.EPOCH : issuedAt.toInstant();
        } catch (AuthException ignored) {
            return null;
        }
    }

    private static String bearerFromHeader(HttpServletRequest req) {
        String authz = req.getHeader("Authorization");
        if (authz != null && authz.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return authz.substring(7).trim();
        }
        return null;
    }

    private record Candidate(String value, Instant issuedAt) {}
}
