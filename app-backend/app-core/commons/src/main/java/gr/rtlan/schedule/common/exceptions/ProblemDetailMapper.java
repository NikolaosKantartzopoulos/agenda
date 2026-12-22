package gr.rtlan.schedule.common.exceptions;

import java.net.URI;
import java.time.Instant;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;

import gr.rtlan.schedule.common.error.ApplicationError;
import gr.rtlan.schedule.common.web.TraceIdContext;

/**
 * Builds RFC 9457 {@link ProblemDetail} error bodies for Schedule API responses.
 */
public final class ProblemDetailMapper {

    private ProblemDetailMapper() {
    }

    public static ProblemDetail fromApplicationException(ApplicationException ex, String requestUri) {
        ApplicationError error = ex.getError();
        return build(
            error.getHttpStatus(),
            error.code(),
            ex.getPublicMessage(),
            error.getDescription(),
            requestUri,
            ex.getFieldErrors().isEmpty() ? null : ex.getFieldErrors(),
            ex.getMeta().isEmpty() ? null : ex.getMeta(),
            ex.isRetryable() ? Boolean.TRUE : null
        );
    }

    public static ProblemDetail build(
        HttpStatus status,
        String code,
        String detail,
        String title,
        String requestUri
    ) {
        return build(status, code, detail, title, requestUri, null, null, null);
    }

    public static ProblemDetail build(
        HttpStatus status,
        String code,
        String detail,
        String title,
        String requestUri,
        Map<String, String> fieldErrors,
        Map<String, Object> meta,
        Boolean retryable
    ) {
        String safeDetail = detail != null ? detail : (title != null ? title : "Request could not be processed");
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, safeDetail);
        if (code != null) {
            problem.setType(URI.create(ProblemDetailConstants.PROBLEM_TYPE_PREFIX + code));
        }
        if (title != null) {
            problem.setTitle(title);
        }
        if (requestUri != null) {
            problem.setInstance(URI.create(requestUri));
        }
        problem.setProperty(ProblemDetailConstants.ERROR_CODE, code);
        problem.setProperty(ProblemDetailConstants.TRACE_ID, TraceIdContext.currentOrNew());
        problem.setProperty(ProblemDetailConstants.TIMESTAMP, Instant.now().toString());
        putIfNonEmpty(problem, ProblemDetailConstants.FIELD_ERRORS, fieldErrors);
        putIfNonEmpty(problem, ProblemDetailConstants.META, meta);
        if (retryable != null) {
            problem.setProperty(ProblemDetailConstants.RETRYABLE, retryable);
        }
        return problem;
    }

    public static String traceId(ProblemDetail problem) {
        Object value = problem.getProperties().get(ProblemDetailConstants.TRACE_ID);
        return value != null ? value.toString() : null;
    }

    private static void putIfNonEmpty(ProblemDetail problem, String key, Map<?, ?> map) {
        if (map != null && !map.isEmpty()) {
            problem.setProperty(key, map);
        }
    }
}
