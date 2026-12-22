package gr.rtlan.schedule.targets.exceptions;


import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;
import gr.rtlan.schedule.targets.error.TargetsApplicationError;
import gr.rtlan.schedule.targets.exception.TargetsException;

import org.springframework.dao.OptimisticLockingFailureException;

@RestControllerAdvice(basePackages = "gr.rtlan.schedule.targets")
@Order(0)
public class TargetsExceptionHandler {

    @ExceptionHandler(TargetsException.class)
    public ResponseEntity<ProblemDetail> handle(TargetsException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "TargetsExceptionHandler");
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<ProblemDetail> onOptimisticLock(OptimisticLockingFailureException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(
            new TargetsException(TargetsApplicationError.TARGET_CONCURRENT_UPDATE),
            req,
            "TargetsExceptionHandler"
        );
    }
}
