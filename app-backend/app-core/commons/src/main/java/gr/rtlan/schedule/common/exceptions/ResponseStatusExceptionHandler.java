package gr.rtlan.schedule.common.exceptions;

import java.util.regex.Pattern;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.server.ResponseStatusException;

/**
 * Fallback RFC 9457 handler for {@link ResponseStatusException} not handled by a module-specific advice.
 */
@ControllerAdvice
@Order(1)
public class ResponseStatusExceptionHandler {

    private static final Pattern SNAKE_CASE = Pattern.compile("^[a-z][a-z0-9_]*$");

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ProblemDetail> handle(ResponseStatusException ex, HttpServletRequest req) {
        HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());
        String reason = ex.getReason();
        String code = toCode(reason, status);
        String detail =
            (reason != null && !reason.isBlank() && !SNAKE_CASE.matcher(reason.trim()).matches())
                ? reason
                : "Request could not be processed";

        ProblemDetail body = ProblemDetailMapper.build(status, code, detail, detail, req.getRequestURI());
        ApiExceptionLogging.handled(
            "ResponseStatusExceptionHandler", req.getRequestURI(), status, code, ProblemDetailMapper.traceId(body), ex);
        return ApplicationExceptionResponses.toResponse(status, body);
    }

    private static String toCode(String reason, HttpStatus status) {
        if (reason != null) {
            String trimmed = reason.trim();
            if (SNAKE_CASE.matcher(trimmed).matches()) {
                return trimmed;
            }
        }
        return switch (status) {
            case UNAUTHORIZED -> "unauthorized";
            case FORBIDDEN -> "forbidden";
            case NOT_FOUND -> "not_found";
            case CONFLICT -> "conflict";
            case BAD_REQUEST -> "bad_request";
            default -> status.is4xxClientError() ? "bad_request" : "internal_error";
        };
    }
}
