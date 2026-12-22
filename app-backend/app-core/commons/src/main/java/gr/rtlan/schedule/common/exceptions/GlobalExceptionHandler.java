package gr.rtlan.schedule.common.exceptions;

import java.util.Locale;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.ConstraintViolationException;

import org.springframework.core.annotation.Order;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BindException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@ControllerAdvice // no basePackages → applies app-wide
@Order(2)         // fallback below domain and response-status advice
public class GlobalExceptionHandler {

    @ExceptionHandler(ApplicationException.class)
    public ResponseEntity<ProblemDetail> handleApplicationException(ApplicationException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "GlobalExceptionHandler");
    }

    @ExceptionHandler({
        MethodArgumentNotValidException.class, BindException.class, ConstraintViolationException.class,
        HandlerMethodValidationException.class, MethodArgumentTypeMismatchException.class,
        MissingServletRequestParameterException.class
    })
    public ResponseEntity<ProblemDetail> handleValidation(Exception ex, HttpServletRequest req) {
        if (ex instanceof HandlerMethodValidationException validation && validation.isForReturnValue()) {
            return handleOther(ex, req);
        }
        Map<String, String> fieldErrors = ValidationErrors.collect(ex);
        String message = ValidationErrors.summaryMessage(fieldErrors);
        ProblemDetail body = ProblemDetailMapper.build(
            HttpStatus.BAD_REQUEST,
            "validation_error",
            message,
            "Validation failed",
            req.getRequestURI(),
            fieldErrors,
            null,
            null
        );
        ApiExceptionLogging.handled("GlobalExceptionHandler", req.getRequestURI(), HttpStatus.BAD_REQUEST,
            "validation_error", ProblemDetailMapper.traceId(body), ex);
        return ApplicationExceptionResponses.toResponse(HttpStatus.BAD_REQUEST, body);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ProblemDetail> handleBadJson(HttpMessageNotReadableException ex, HttpServletRequest req) {
        ProblemDetail body = ProblemDetailMapper.build(
            HttpStatus.BAD_REQUEST,
            "malformed_json",
            "Malformed request body",
            "Malformed request body",
            req.getRequestURI()
        );
        ApiExceptionLogging.handled(
            "GlobalExceptionHandler", req.getRequestURI(), HttpStatus.BAD_REQUEST, "malformed_json",
            ProblemDetailMapper.traceId(body), ex);
        return ApplicationExceptionResponses.toResponse(HttpStatus.BAD_REQUEST, body);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ProblemDetail> handleConflict(DataIntegrityViolationException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.dataIntegrityConflict(ex, req, "GlobalExceptionHandler");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ProblemDetail> handleOther(Exception ex, HttpServletRequest req) {
        if (ex instanceof ErrorResponse error && error.getStatusCode().is4xxClientError()) {
            HttpStatus status = HttpStatus.valueOf(error.getStatusCode().value());
            String code = status.name().toLowerCase(Locale.ROOT);
            String title = status.getReasonPhrase();
            ProblemDetail body = ProblemDetailMapper.build(status, code, title, title, req.getRequestURI());
            ApiExceptionLogging.handled(
                "GlobalExceptionHandler", req.getRequestURI(), status, code, ProblemDetailMapper.traceId(body), ex);
            return ResponseEntity.status(status)
                .headers(error.getHeaders())
                .contentType(MediaType.APPLICATION_PROBLEM_JSON)
                .body(body);
        }
        ProblemDetail body = ProblemDetailMapper.build(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "unhandled_exception",
            "Something went wrong. Please try again.",
            "Internal server error",
            req.getRequestURI()
        );
        ApiExceptionLogging.handled(
            "GlobalExceptionHandler", req.getRequestURI(), HttpStatus.INTERNAL_SERVER_ERROR, "unhandled_exception",
            ProblemDetailMapper.traceId(body), ex);
        return ApplicationExceptionResponses.toResponse(HttpStatus.INTERNAL_SERVER_ERROR, body);
    }
}
