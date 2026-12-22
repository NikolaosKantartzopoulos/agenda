package gr.rtlan.schedule.auth.exceptions;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.auth.exception.AuthException;
import gr.rtlan.schedule.common.exceptions.ApiExceptionLogging;
import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;
import gr.rtlan.schedule.common.exceptions.ProblemDetailMapper;

@RestControllerAdvice
@Order(-10)
public class AuthExceptionHandler {

    @ExceptionHandler(AuthException.class)
    public ResponseEntity<ProblemDetail> handleAuthException(AuthException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "AuthExceptionHandler");
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ProblemDetail> handleForbidden(AccessDeniedException ex, HttpServletRequest req) {
        ProblemDetail body = ProblemDetailMapper.build(
            HttpStatus.FORBIDDEN,
            "access_denied",
            "Access is denied",
            "Access is denied",
            req.getRequestURI()
        );
        ApiExceptionLogging.handled(
            "AuthExceptionHandler", req.getRequestURI(), HttpStatus.FORBIDDEN, "access_denied",
            ProblemDetailMapper.traceId(body), ex);
        return ApplicationExceptionResponses.toResponse(HttpStatus.FORBIDDEN, body);
    }
}
