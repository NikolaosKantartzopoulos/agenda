package gr.rtlan.schedule.auth.converter.context;

import java.time.Instant;
import java.util.UUID;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class RotateRefreshTokenContext {

    private final String username;
    private final UUID rootJti;
    private final UUID jti;
    private final String tokenHash;
    private final Instant expiresAt;
}
