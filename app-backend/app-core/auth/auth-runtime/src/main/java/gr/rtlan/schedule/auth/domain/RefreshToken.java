package gr.rtlan.schedule.auth.domain;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(
    name = "auth_refresh_tokens",
    indexes = {
        @Index(name = "idx_refresh_username", columnList = "username"),
        @Index(name = "idx_refresh_root_family", columnList = "root_jti"),
        @Index(name = "idx_refresh_expires_at", columnList = "expires_at")
    },
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_refresh_jti", columnNames = {"jti"})
    }
)
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // FK to agenda_application_users(username)
    @Column(name = "username", length = 32, nullable = false)
    private String username;

    // JWT ID (refresh token 'jti')
    @Column(name = "jti", nullable = false)
    private UUID jti;

    // First token's jti in the rotation chain
    @Column(name = "root_jti", nullable = false)
    private UUID rootJti;

    // jti of the token that replaced this one
    @Column(name = "replaced_by_jti")
    private UUID replacedByJti;

    // SHA-256 hex of the raw refresh token (VARCHAR(64) in DB)
    @Column(name = "token_hash", nullable = false, length = 64)
    private String tokenHash;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "revoked_at")
    private Instant revokedAt;

    // Optional diagnostics
    @Column(name = "user_agent")
    private String userAgent;

    // Convenience helpers
    @Transient
    public boolean isExpired() { return expiresAt != null && expiresAt.isBefore(Instant.now()); }

    @Transient
    public boolean isRevoked() { return revokedAt != null; }

    @Transient
    public boolean isReplaced() { return replacedByJti != null; }

    @Transient
    public boolean isActive() { return !isRevoked() && !isExpired() && !isReplaced(); }

    @Transient
    public UUID rootIdOrSelf() { return rootJti != null ? rootJti : jti; }
}
