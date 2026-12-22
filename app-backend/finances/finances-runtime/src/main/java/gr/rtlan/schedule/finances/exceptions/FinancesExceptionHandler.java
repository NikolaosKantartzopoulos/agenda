package gr.rtlan.schedule.finances.exceptions;


import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;
import gr.rtlan.schedule.finances.exception.FinancesException;
import gr.rtlan.schedule.finances.support.FinancesDataIntegrityMapper;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;

@RestControllerAdvice(basePackages = "gr.rtlan.schedule.finances")
@Order(0)
public class FinancesExceptionHandler {

    @ExceptionHandler(FinancesException.class)
    public ResponseEntity<ProblemDetail> onApplicationException(FinancesException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "FinancesExceptionHandler");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ProblemDetail> onDataIntegrityViolation(
        DataIntegrityViolationException ex,
        HttpServletRequest req
    ) {
        return FinancesDataIntegrityMapper.map(ex)
            .map(error -> ApplicationExceptionResponses.from(
                FinancesException.of(error),
                req,
                "FinancesExceptionHandler"
            ))
            .orElseGet(() -> ApplicationExceptionResponses.dataIntegrityConflict(ex, req, "FinancesExceptionHandler"));
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<ProblemDetail> onOptimisticLock(
        OptimisticLockingFailureException ex,
        HttpServletRequest req
    ) {
        return ApplicationExceptionResponses.from(
            FinancesException.of(FinancesApplicationError.CONCURRENT_UPDATE),
            req,
            "FinancesExceptionHandler"
        );
    }
}
