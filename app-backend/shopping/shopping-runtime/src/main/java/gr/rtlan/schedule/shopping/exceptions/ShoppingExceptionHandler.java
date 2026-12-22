package gr.rtlan.schedule.shopping.exceptions;


import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;
import gr.rtlan.schedule.shopping.api.errors.ShoppingErrorCode;
import gr.rtlan.schedule.shopping.api.errors.ShoppingException;
import gr.rtlan.schedule.shopping.support.ShoppingDataIntegrityMapper;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;

@RestControllerAdvice(basePackages = "gr.rtlan.schedule.shopping")
@Order(0)
public class ShoppingExceptionHandler {

    @ExceptionHandler(ShoppingException.class)
    public ResponseEntity<ProblemDetail> handle(ShoppingException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "ShoppingExceptionHandler");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ProblemDetail> onDataIntegrityViolation(
        DataIntegrityViolationException ex,
        HttpServletRequest req
    ) {
        return ShoppingDataIntegrityMapper.map(ex)
            .map(code -> ApplicationExceptionResponses.from(ShoppingException.of(code), req, "ShoppingExceptionHandler"))
            .orElseGet(() -> ApplicationExceptionResponses.dataIntegrityConflict(ex, req, "ShoppingExceptionHandler"));
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<ProblemDetail> onOptimisticLock(
        OptimisticLockingFailureException ex,
        HttpServletRequest req
    ) {
        return ApplicationExceptionResponses.from(
            ShoppingException.of(ShoppingErrorCode.CONCURRENT_UPDATE),
            req,
            "ShoppingExceptionHandler"
        );
    }
}
