package gr.rtlan.schedule.common.exceptions;

import java.util.Collections;
import java.util.Map;
import java.util.Objects;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;

/**
 * Base domain exception for Schedule modules.
 * <p>
 * Handlers map {@link #getPublicMessage()} and {@link ApplicationError#code()} to the API envelope.
 * Optional {@link #meta} and {@link #fieldErrors} are client-safe enrichment for the frontend.
 * {@link #logContext} is logged server-side only and is never included in HTTP responses.
 * <p>
 * Do not put PII, passwords, stack fragments, or other sensitive details in {@code userMessage},
 * {@code meta}, or {@code fieldErrors}. Use {@link #withLogContext(Map)} for internal diagnostics.
 */
@Getter
public class ApplicationException extends RuntimeException {

    private final ApplicationError error;
    private final String userMessage;
    private final Map<String, String> fieldErrors;
    private final Map<String, Object> meta;
    private final Map<String, Object> logContext;
    private final boolean retryable;

    public ApplicationException(ApplicationError error) {
        this(error, null, null, null, null, false, null);
    }

    public ApplicationException(ApplicationError error, String userMessage) {
        this(error, userMessage, null, null, null, false, null);
    }

    public ApplicationException(ApplicationError error, Throwable cause) {
        this(error, null, null, null, null, false, cause);
    }

    public ApplicationException(ApplicationError error, String userMessage, Throwable cause) {
        this(error, userMessage, null, null, null, false, cause);
    }

    protected ApplicationException(
        ApplicationError error,
        String userMessage,
        Map<String, String> fieldErrors,
        Map<String, Object> meta,
        Map<String, Object> logContext,
        boolean retryable,
        Throwable cause
    ) {
        super(userMessage != null ? userMessage : error.getDescription(), cause);
        this.error = Objects.requireNonNull(error);
        this.userMessage = userMessage;
        this.fieldErrors = unmodifiableOrEmpty(fieldErrors);
        this.meta = unmodifiableOrEmpty(meta);
        this.logContext = unmodifiableOrEmpty(logContext);
        this.retryable = retryable;
    }

    /** Client-safe message for API responses and frontend mappers. */
    public String getPublicMessage() {
        return userMessage != null ? userMessage : error.getDescription();
    }

    @Override
    public String getMessage() {
        return getPublicMessage();
    }

    public ApplicationException withFields(Map<String, String> fieldErrorMap) {
        return copy(fieldErrorMap, meta, logContext, retryable);
    }

    public ApplicationException withMeta(Map<String, Object> metaMap) {
        return copy(fieldErrors, metaMap, logContext, retryable);
    }

    public ApplicationException withLogContext(Map<String, Object> logContextMap) {
        return copy(fieldErrors, meta, logContextMap, retryable);
    }

    public ApplicationException retryable(boolean retryableFlag) {
        return copy(fieldErrors, meta, logContext, retryableFlag);
    }

    protected ApplicationException copy(
        Map<String, String> nextFieldErrors,
        Map<String, Object> nextMeta,
        Map<String, Object> nextLogContext,
        boolean nextRetryable
    ) {
        return new ApplicationException(error, userMessage, nextFieldErrors, nextMeta, nextLogContext, nextRetryable, getCause());
    }

    private static <K, V> Map<K, V> unmodifiableOrEmpty(Map<K, V> map) {
        if (map == null || map.isEmpty()) {
            return Collections.emptyMap();
        }
        return Collections.unmodifiableMap(map);
    }
}
