package gr.rtlan.schedule.health.exceptions;


import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;
import gr.rtlan.schedule.health.api.errors.HealthException;
import gr.rtlan.schedule.health.support.HealthDataIntegrityMapper;

import org.springframework.dao.DataIntegrityViolationException;

@RestControllerAdvice(basePackages = "gr.rtlan.schedule.health")
@Order(0)
public class HealthExceptionHandler {

    @ExceptionHandler(HealthException.class)
    public ResponseEntity<ProblemDetail> handle(HealthException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "HealthExceptionHandler");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ProblemDetail> onDataIntegrityViolation(
        DataIntegrityViolationException ex,
        HttpServletRequest req
    ) {
        return HealthDataIntegrityMapper.map(ex)
            .map(code -> ApplicationExceptionResponses.from(HealthException.of(code), req, "HealthExceptionHandler"))
            .orElseGet(() -> ApplicationExceptionResponses.dataIntegrityConflict(ex, req, "HealthExceptionHandler"));
    }
}
