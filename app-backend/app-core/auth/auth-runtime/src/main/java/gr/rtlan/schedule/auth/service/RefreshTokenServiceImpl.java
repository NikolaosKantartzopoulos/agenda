package gr.rtlan.schedule.auth.service;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import gr.rtlan.schedule.auth.converter.context.CreateRefreshTokenContext;
import gr.rtlan.schedule.auth.converter.context.RotateRefreshTokenContext;
import gr.rtlan.schedule.auth.domain.RefreshToken;
import gr.rtlan.schedule.auth.dto.CreatedRefresh;
import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.auth.repository.RefreshTokenRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.convert.ConversionService;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;

import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class RefreshTokenServiceImpl implements RefreshTokenService {

    /** Parallel proxy/refresh-session/apiFetch races; in-memory only (lost on restart). */
    private static final Duration IDEMPOTENT_REFRESH_TTL = Duration.ofSeconds(60);

    private final RefreshTokenRepository repo;
    private final JwtTokenService jwt;
    private final ConversionService conversionService;

    private final Cache<String, CreatedRefresh> idempotentRefresh = Caffeine.newBuilder()
        .expireAfterWrite(IDEMPOTENT_REFRESH_TTL)
        .maximumSize(4_096)
        .build();

    @Override
    @Transactional
    public CreatedRefresh create(String username, String userAgent) {
        if (username == null || username.isBlank()) {
            LOG.debug("create: missing username");
            throw new AuthException(AuthApplicationError.REFRESH_USERNAME_MISSING);
        }

        UUID jti = UUID.randomUUID();
        String raw = jwt.generateRefreshToken(username, jti.toString());

        RefreshToken row = conversionService.convert(new CreateRefreshTokenContext(
            username,
            nullSafeTrim(userAgent, 1024),
            jti,
            jti,
            sha256Hex(raw),
            jwt.extractExpiration(raw).toInstant()
        ), RefreshToken.class);

        try {
            repo.save(row);
            LOG.debug("create: stored refresh for sub='{}' jti='{}' exp='{}'",
                safe(username), jti, row.getExpiresAt());
        } catch (DataAccessException dae) {
            LOG.error("create: persistence error for jti='{}'", jti, dae);
            throw new AuthException(AuthApplicationError.REFRESH_PERSIST_ERROR, dae);
        }
        return new CreatedRefresh(raw);
    }

    @Override
    @Transactional
    public CreatedRefresh rotate(String presentedRaw) {
        if (presentedRaw == null || presentedRaw.isBlank()) {
            LOG.debug("rotate: missing token");
            throw new AuthException(AuthApplicationError.REFRESH_MISSING);
        }

        CreatedRefresh cached = getIdempotent(presentedRaw);
        if (cached != null) {
            LOG.debug("rotate: idempotent cache hit");
            return cached;
        }

        var claims = jwt.parseAndValidate(presentedRaw);
        String username = claims.getSubject();
        String jtiStr   = claims.getId();
        if (jtiStr == null || jtiStr.isBlank()) {
            LOG.debug("rotate: token missing jti for sub='{}'", safe(username));
            throw new AuthException(AuthApplicationError.REFRESH_JTI_MISSING);
        }

        UUID jti = parseUuid(jtiStr);
        RefreshToken current = repo.findByJtiForUpdate(jti)
            .orElseThrow(() -> {
                LOG.debug("rotate: DB row not found for jti='{}'", jti);
                return new AuthException(AuthApplicationError.REFRESH_NOT_FOUND);
            });

        String presentedHash = sha256Hex(presentedRaw);
        if (!presentedHash.equalsIgnoreCase(current.getTokenHash())) {
            LOG.warn("rotate: hash mismatch for jti='{}' (possible theft/reuse). Revoking family root='{}'",
                jti, current.getRootJti());
            repo.revokeFamily(current.getRootJti(), Instant.now());
            throw new AuthException(AuthApplicationError.REFRESH_HASH_MISMATCH);
        }

        if (current.getRevokedAt() != null) {
            return staleReplayOrCached(presentedRaw, current, AuthApplicationError.REFRESH_REVOKED);
        }
        if (current.getReplacedByJti() != null) {
            return staleReplayOrCached(presentedRaw, current, AuthApplicationError.REFRESH_REUSED);
        }
        if (current.getExpiresAt().isBefore(Instant.now())) {
            LOG.debug("rotate: token expired jti='{}' exp='{}'", jti, current.getExpiresAt());
            throw new AuthException(AuthApplicationError.REFRESH_EXPIRED);
        }

        UUID newJti = UUID.randomUUID();
        String rawNew = jwt.generateRefreshToken(username, newJti.toString());

        RefreshToken next = conversionService.convert(new RotateRefreshTokenContext(
            username,
            current.getRootJti(),
            newJti,
            sha256Hex(rawNew),
            jwt.extractExpiration(rawNew).toInstant()
        ), RefreshToken.class);

        try {
            repo.save(next);
            current.setReplacedByJti(newJti);
            current.setRevokedAt(Instant.now());
            repo.save(current);
            LOG.debug("rotate: rotated family root='{}' old='{}' new='{}' exp='{}'",
                current.getRootJti(), jti, newJti, next.getExpiresAt());
        } catch (DataAccessException dae) {
            LOG.error("rotate: persistence error root='{}' old='{}' new='{}'",
                current.getRootJti(), jti, newJti, dae);
            throw new AuthException(AuthApplicationError.REFRESH_ROTATE_ERROR, dae);
        }

        CreatedRefresh result = new CreatedRefresh(rawNew);
        putIdempotent(presentedRaw, result);
        return result;
    }

    /**
     * Same presented JWT within TTL → return the already-issued successor.
     * After TTL, fail this request but do <em>not</em> revoke the family: a stale browser cookie
     * replaying an already-rotated jti would otherwise log out the holder of the successor.
     * Family revoke stays on {@code hash mismatch} (two different raw tokens for one jti).
     */
    private CreatedRefresh staleReplayOrCached(
        String presentedRaw,
        RefreshToken current,
        AuthApplicationError error
    ) {
        CreatedRefresh cached = getIdempotent(presentedRaw);
        if (cached != null) {
            LOG.debug("rotate: idempotent cache hit after {} jti='{}'", error.code(), current.getJti());
            return cached;
        }
        // long revokedAgeMs = current.getRevokedAt() == null
        //     ? -1
        //     : Duration.between(current.getRevokedAt(), Instant.now()).toMillis();
        // LOG.warn(
        //     "rotate: stale replay code='{}' jti='{}' replacedBy='{}' revokedAgeMs='{}' family='{}' sub='{}' — not revoking family",
        //     error.code(),
        //     current.getJti(),
        //     current.getReplacedByJti(),
        //     revokedAgeMs,
        //     current.getRootJti(),
        //     safe(current.getUsername())
        // );
        throw new AuthException(error);
    }

    private CreatedRefresh getIdempotent(String presentedRaw) {
        return idempotentRefresh.getIfPresent(presentedRaw);
    }

    private void putIdempotent(String presentedRaw, CreatedRefresh result) {
        idempotentRefresh.put(presentedRaw, result);
    }

    @Override
    @Transactional
    public void revokeByPresented(String presentedRaw) {
        if (presentedRaw == null || presentedRaw.isBlank()) {
            LOG.debug("revokeByPresented: missing token");
            return; // best-effort
        }
        try {
            var claims = jwt.parseAndValidate(presentedRaw);
            UUID jti = parseUuid(claims.getId());
            repo.revokeOne(jti, Instant.now());
            LOG.debug("revokeByPresented: revoked jti='{}'", jti);
        } catch (Exception ex) {
            LOG.debug("revokeByPresented: ignore ({})", ex.getMessage());
        }
    }

    @Override
    @Transactional
    public void revokeFamily(String rootJti) {
        UUID root = parseUuid(rootJti);
        try {
            repo.revokeFamily(root, Instant.now());
            LOG.debug("revokeFamily: revoked family root='{}'", root);
        } catch (DataAccessException dae) {
            LOG.error("revokeFamily: persistence error root='{}'", root, dae);
            throw new AuthException(AuthApplicationError.REFRESH_REVOKE_ERROR, dae);
        }
    }

    @Override
    @Transactional
    public int purgeExpired() {
        try {
            int revoked = purgeRevokedLeaves();
            int expired = repo.deleteExpiredLeaves(Instant.now());
            int total = revoked + expired;
            if (total > 0) {
                LOG.info("purgeExpired: removed {} rows (revoked={}, expired={})", total, revoked, expired);
            } else {
                LOG.debug("purgeExpired: nothing to remove");
            }
            return total;
        } catch (DataAccessException dae) {
            LOG.error("purgeExpired: persistence error", dae);
            throw new AuthException(AuthApplicationError.REFRESH_PURGE_ERROR, dae);
        }
    }

    /** Removes revoked rows in passes so {@code replaced_by_jti} FKs are respected. */
    private int purgeRevokedLeaves() {
        int total = 0;
        int batch;
        do {
            batch = repo.deleteRevokedLeaves();
            total += batch;
        } while (batch > 0);
        return total;
    }

    @Override
    @Transactional
    public void revokeAllForUser(String username) {
        if (username == null || username.isBlank()) return;
        var now = Instant.now();
        try {
            repo.findActiveByUsername(username, now).forEach(rt ->
                repo.revokeFamily(rt.getRootJti(), now)
            );
            LOG.debug("revokeAllForUser: revoked all families for sub='{}'", safe(username));
        } catch (DataAccessException dae) {
            LOG.error("revokeAllForUser: persistence error for sub='{}'", safe(username), dae);
            throw new AuthException(AuthApplicationError.REFRESH_REVOKE_USER_ERROR, dae);
        }
    }

    private static String sha256Hex(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(input.getBytes(java.nio.charset.StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception e) {
            throw new AuthException(AuthApplicationError.SHA256_ERROR, e);
        }
    }

    private static UUID parseUuid(String value) {
        try {
            return UUID.fromString(value);
        } catch (IllegalArgumentException ex) {
            throw new AuthException(AuthApplicationError.REFRESH_JTI_INVALID);
        }
    }

    private static String nullSafeTrim(String value, int maxLen) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.length() <= maxLen ? trimmed : trimmed.substring(0, maxLen);
    }

    private static String safe(String value) { return value; }
}
