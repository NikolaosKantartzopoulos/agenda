package gr.rtlan.schedule.auth.error;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum AuthApplicationError implements ApplicationError {

    AUTH_USERNAME_EXISTS("Username already exists", HttpStatus.CONFLICT),
    AUTH_EMAIL_EXISTS("Email already exists", HttpStatus.CONFLICT),
    AUTH_SIGNUP_DISABLED("Signup is disabled in demo mode", HttpStatus.FORBIDDEN),
    AUTH_SIGNUP_PERSIST_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    AUTH_LOGIN_MISSING_FIELDS("Missing username or password", HttpStatus.BAD_REQUEST),
    AUTH_BAD_CREDENTIALS("Invalid username or password", HttpStatus.UNAUTHORIZED),
    AUTH_LOGIN_PERSIST_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    AUTH_LOGIN_UNEXPECTED("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    AUTH_UNAUTHENTICATED("Authentication required", HttpStatus.UNAUTHORIZED),
    AUTH_FORBIDDEN_NOT_APP_ADMIN("Only app admins can perform this action", HttpStatus.FORBIDDEN),
    AUTH_USER_NOT_FOUND("User not found", HttpStatus.NOT_FOUND),
    AUTH_LOGOUT_ALL_PERSIST_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    AUTH_PURGE_PERSIST_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    AUTH_REFRESH_PERSIST_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    AUTH_REFRESH_UNEXPECTED("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),

    REFRESH_USERNAME_MISSING("Refresh token username missing", HttpStatus.UNAUTHORIZED),
    REFRESH_MISSING("Refresh token is missing", HttpStatus.UNAUTHORIZED),
    REFRESH_NOT_FOUND("Refresh token not found", HttpStatus.UNAUTHORIZED),
    REFRESH_HASH_MISMATCH("Refresh token is invalid", HttpStatus.UNAUTHORIZED),
    REFRESH_REVOKED("Refresh token has been revoked", HttpStatus.UNAUTHORIZED),
    REFRESH_REUSED("Refresh token has already been used", HttpStatus.UNAUTHORIZED),
    REFRESH_EXPIRED("Refresh token has expired", HttpStatus.UNAUTHORIZED),
    REFRESH_INVALID("Refresh token is invalid", HttpStatus.UNAUTHORIZED),
    REFRESH_JTI_INVALID("Refresh token is invalid", HttpStatus.UNAUTHORIZED),
    REFRESH_JTI_MISSING("Refresh token is invalid", HttpStatus.UNAUTHORIZED),
    REFRESH_PERSIST_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    REFRESH_ROTATE_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    REFRESH_REVOKE_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    REFRESH_PURGE_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    REFRESH_REVOKE_USER_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    SHA256_ERROR("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),

    JWT_SECRET_MISSING("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    JWT_SECRET_INVALID_BASE64("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    JWT_SECRET_TOO_SHORT("An unexpected error occurred", HttpStatus.INTERNAL_SERVER_ERROR),
    JWT_SUBJECT_MISSING("Authentication token is invalid", HttpStatus.UNAUTHORIZED),
    JWT_JTI_MISSING("Authentication token is invalid", HttpStatus.UNAUTHORIZED),
    JWT_MISSING("Authentication token is missing", HttpStatus.UNAUTHORIZED),
    JWT_EXPIRED("Authentication token has expired", HttpStatus.UNAUTHORIZED),
    JWT_INVALID("Authentication token is invalid", HttpStatus.UNAUTHORIZED),
    JWT_PARSE_ERROR("Authentication token is invalid", HttpStatus.UNAUTHORIZED),
    JWT_CLAIM_MISSING("Authentication token is invalid", HttpStatus.UNAUTHORIZED);

    private final String description;
    private final HttpStatus httpStatus;

    @Override
    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
