package gr.rtlan.schedule.auth.converter.context;

import java.time.Instant;
import java.util.UUID;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateRefreshTokenContext {

    private final String username;
    private final String userAgent;
    private final UUID jti;
    private final UUID rootJti;
    private final String tokenHash;
    private final Instant expiresAt;
}
