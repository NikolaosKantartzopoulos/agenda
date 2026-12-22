package gr.rtlan.schedule.auth.repository;

import gr.rtlan.schedule.auth.domain.RefreshToken;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.*;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByJti(UUID jti);

    @Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("select rt from RefreshToken rt where rt.jti = :jti")
    Optional<RefreshToken> findByJtiForUpdate(@Param("jti") UUID jti);

    List<RefreshToken> findAllByRootJti(UUID rootJti);

    @Query("""
        select rt from RefreshToken rt
        where rt.username = :username
          and rt.revokedAt is null
          and rt.expiresAt > :now
        order by rt.createdAt desc
    """)
    List<RefreshToken> findActiveByUsername(
        @Param("username") String username,
        @Param("now") Instant now
    );

    @Modifying
    @Query("""
        update RefreshToken rt
           set rt.revokedAt = :now
         where rt.rootJti = :rootJti
           and rt.revokedAt is null
    """)
    int revokeFamily(@Param("rootJti") UUID rootJti, @Param("now") Instant now);

    @Modifying
    @Query("""
        update RefreshToken rt
           set rt.revokedAt = :now
         where rt.jti = :jti
           and rt.revokedAt is null
    """)
    int revokeOne(@Param("jti") UUID jti, @Param("now") Instant now);

    /**
     * Deletes revoked rows that are not referenced by another row's {@code replaced_by_jti}
     * (rotation-chain leaves). Run repeatedly until it returns 0.
     */
    @Modifying(clearAutomatically = true)
    @Query(
        value = """
            DELETE FROM auth_refresh_tokens rt
            WHERE rt.revoked_at IS NOT NULL
              AND NOT EXISTS (
                SELECT 1 FROM auth_refresh_tokens other
                WHERE other.replaced_by_jti = rt.jti
              )
            """,
        nativeQuery = true
    )
    int deleteRevokedLeaves();

    /**
     * Deletes expired rows that are not referenced as a replacement target.
     */
    @Modifying(clearAutomatically = true)
    @Query(
        value = """
            DELETE FROM auth_refresh_tokens rt
            WHERE rt.expires_at < :now
              AND NOT EXISTS (
                SELECT 1 FROM auth_refresh_tokens other
                WHERE other.replaced_by_jti = rt.jti
              )
            """,
        nativeQuery = true
    )
    int deleteExpiredLeaves(@Param("now") Instant now);
}
