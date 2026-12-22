package gr.rtlan.schedule.auth.service;

import gr.rtlan.schedule.auth.dto.CreatedRefresh;

public interface RefreshTokenService {

    /** Create first refresh token for a session (root == jti). */
    CreatedRefresh create(String username, String userAgent);

    /** Validate + ROTATE the presented refresh token (reuse detection). */
    CreatedRefresh rotate(String presentedRaw);

    /** Best-effort revoke by presented raw token (no-op if not found). */
    void revokeByPresented(String presentedRaw);

    /** Revoke the entire rotation family (root_jti). */
    void revokeFamily(String rootJti);

    void revokeAllForUser(String username);
    /** Housekeeping: delete revoked and expired refresh-token rows. */
    int purgeExpired();
}
