package gr.rtlan.schedule.common.exceptions;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.dao.DataIntegrityViolationException;

import gr.rtlan.schedule.common.error.ApplicationError;

/**
 * Maps handled {@link ApplicationException} instances to RFC 9457 {@link ProblemDetail} responses.
 * Full exception detail (including {@link ApplicationException#getLogContext()}) is logged;
 * only client-safe fields are returned in the response body.
 */
public final class ApplicationExceptionResponses {

    private ApplicationExceptionResponses() {}

    public static ResponseEntity<ProblemDetail> from(
        ApplicationException ex,
        HttpServletRequest req,
        String handlerName
    ) {
        ApplicationError error = ex.getError();
        HttpStatus status = error.getHttpStatus();
        String code = error.code();
        ProblemDetail body = ProblemDetailMapper.fromApplicationException(ex, req.getRequestURI());

        ApiExceptionLogging.handledApplicationException(
            handlerName, req.getRequestURI(), status, code, ProblemDetailMapper.traceId(body), ex);
        return toResponse(status, body);
    }

    public static ResponseEntity<ProblemDetail> toResponse(HttpStatus status, ProblemDetail body) {
        return ResponseEntity.status(status)
            .contentType(MediaType.APPLICATION_PROBLEM_JSON)
            .body(body);
    }

    public static ResponseEntity<ProblemDetail> dataIntegrityConflict(
        DataIntegrityViolationException ex, HttpServletRequest req, String handlerName
    ) {
        HttpStatus status = HttpStatus.CONFLICT;
        String code = "data_integrity";
        ProblemDetail body = ProblemDetailMapper.build(
            status, code, "Operation conflicts with existing data", "Data integrity conflict", req.getRequestURI());
        ApiExceptionLogging.handled(handlerName, req.getRequestURI(), status, code, ProblemDetailMapper.traceId(body), ex);
        return toResponse(status, body);
    }
}
