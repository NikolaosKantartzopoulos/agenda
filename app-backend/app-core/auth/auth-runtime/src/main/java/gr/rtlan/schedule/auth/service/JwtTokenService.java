package gr.rtlan.schedule.auth.service;

import java.time.Instant;
import java.util.Date;
import java.util.Map;
import java.util.function.Function;

import javax.crypto.SecretKey;

import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class JwtTokenService {

    private final SecretKey key;
    private final long accessTtlMs;
    private final long refreshTtlMs;
    private final String issuer;
    private final String audience;

    public JwtTokenService(
        @Value("${security.jwt.secret-key}") String b64Secret,
        @Value("${security.jwt.access-token-expiration-ms}") long accessTtlMs,
        @Value("${security.jwt.refresh-token-expiration-ms}") long refreshTtlMs,
        @Value("${security.jwt.issuer:agenda-personal}") String issuer,
        @Value("${security.jwt.audience:agenda-personal-web}") String audience
    ) {
        if (b64Secret == null || b64Secret.isBlank()) {
            LOG.error("JWT secret-key is missing");
            throw new AuthException(AuthApplicationError.JWT_SECRET_MISSING);
        }
        byte[] secret;
        try {
            secret = Decoders.BASE64.decode(b64Secret);
        } catch (AuthException e) {
            LOG.error("JWT secret-key is not valid Base64");
            throw new AuthException(AuthApplicationError.JWT_SECRET_INVALID_BASE64, e);
        }
        if (secret.length < 32) { // 256-bit minimum
            LOG.error("JWT secret-key too short: {} bytes (need >= 32)", secret.length);
            throw new AuthException(AuthApplicationError.JWT_SECRET_TOO_SHORT);
        }

        this.key = Keys.hmacShaKeyFor(secret);
        this.accessTtlMs = accessTtlMs;
        this.refreshTtlMs = refreshTtlMs;
        this.issuer = issuer;
        this.audience = audience;

        LOG.info("JWT service initialized: issuer='{}', audience='{}', accessTtlMs={}, refreshTtlMs={}",
            issuer, audience, accessTtlMs, refreshTtlMs);
    }

    // access token
    public String generateAccessToken(String username) {
        return generateAccessToken(username, Map.of());
    }

    /** Overload to add custom claims (e.g., roles) to access token */
    public String generateAccessToken(String username, Map<String, Object> customClaims) {
        if (username == null || username.isBlank()) {
            throw new AuthException(AuthApplicationError.JWT_SUBJECT_MISSING);
        }
        Instant now = Instant.now();
        Instant exp = now.plusMillis(accessTtlMs);

        String token = Jwts.builder()
            .header().type("JWT").and()
            .claims(customClaims).subject(username)
            .issuer(issuer).audience().add(audience).and()
            .issuedAt(Date.from(now))
            .expiration(Date.from(exp))
            .signWith(key, Jwts.SIG.HS256)
            .compact();

        if (LOG.isDebugEnabled()) {
            LOG.debug("Generated access token for sub='{}' exp='{}'", username, exp);
        }
        return token;
    }

    // refresh token
    public String generateRefreshToken(String username, String jti) {
        if (username == null || username.isBlank()) {
            throw new AuthException(AuthApplicationError.JWT_SUBJECT_MISSING);
        }
        if (jti == null || jti.isBlank()) {
            throw new AuthException(AuthApplicationError.JWT_JTI_MISSING);
        }

        Instant now = Instant.now();
        Instant exp = now.plusMillis(refreshTtlMs);

        String token = Jwts.builder()
            .id(jti)
            .subject(username)
            .issuer(issuer)
            .audience().add(audience).and()
            .issuedAt(Date.from(now))
            .expiration(Date.from(exp))
            .signWith(key, Jwts.SIG.HS256)
            .compact();

        if (LOG.isDebugEnabled()) {
            LOG.debug("Generated refresh token for sub='{}' jti='{}' exp='{}'", username, jti, exp);
        }
        return token;
    }

    // parse / validate (no DB)
    public Claims parseAndValidate(String jwt) {
        if (jwt == null || jwt.isBlank()) {
            LOG.debug("parseAndValidate called with empty JWT");
            throw new AuthException(AuthApplicationError.JWT_MISSING);
        }
        try {
            Claims claims = Jwts.parser()
                .requireIssuer(issuer)
                .requireAudience(audience)
                .clockSkewSeconds(60)
                .verifyWith(key)
                .build()
                .parseSignedClaims(jwt)
                .getPayload();

            if (LOG.isTraceEnabled()) {
                LOG.trace("JWT parsed OK: sub='{}' jti='{}' exp='{}'", claims.getSubject(), claims.getId(), claims.getExpiration());
            }
            return claims;
        } catch (ExpiredJwtException ex) {
            LOG.debug("JWT expired: sub='{}' exp='{}'", ex.getClaims() != null ? ex.getClaims().getSubject() : "?", ex.getClaims() != null ? ex.getClaims().getExpiration() : "?");
            throw new AuthException(AuthApplicationError.JWT_EXPIRED, ex);
        } catch (JwtException ex) {
            // SignatureException, MalformedJwtException, UnsupportedJwtException, MissingClaim/IncorrectClaim, etc.
            LOG.debug("JWT invalid: {}", ex.getMessage());
            throw new AuthException(AuthApplicationError.JWT_INVALID, ex);
        } catch (Exception ex) {
            LOG.error("JWT parse unexpected error", ex);
            throw new AuthException(AuthApplicationError.JWT_PARSE_ERROR, ex);
        }
    }

    public String extractUsername(String jwt) {
        return extractClaim(jwt, Claims::getSubject);
    }

    public Date extractExpiration(String jwt) {
        return extractClaim(jwt, Claims::getExpiration);
    }

    public boolean isExpired(String jwt) {
        try {
            return extractExpiration(jwt).before(new Date());
        } catch (AuthException e) {
            // If token invalid, treat as expired for caller logic
            return true;
        }
    }

    private <T> T extractClaim(String token, Function<Claims, T> resolver) {
        Claims claims = parseAndValidate(token);
        T val = resolver.apply(claims);
        if (val == null) {
            LOG.debug("JWT claim missing from token (resolver: {})", resolver);
            throw new AuthException(AuthApplicationError.JWT_CLAIM_MISSING);
        }
        return val;
    }
}
