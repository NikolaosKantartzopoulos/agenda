package gr.rtlan.schedule.calendar.exceptions;


import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.calendar.api.errors.CalendarErrorCode;
import gr.rtlan.schedule.calendar.api.errors.CalendarException;
import gr.rtlan.schedule.calendar.support.CalendarDataIntegrityMapper;
import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.OptimisticLockingFailureException;

@RestControllerAdvice(basePackages = "gr.rtlan.schedule.calendar")
@Order(0)
public class CalendarExceptionHandler {

    @ExceptionHandler(CalendarException.class)
    public ResponseEntity<ProblemDetail> handle(CalendarException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "CalendarExceptionHandler");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ProblemDetail> onDataIntegrityViolation(
        DataIntegrityViolationException ex,
        HttpServletRequest req
    ) {
        return CalendarDataIntegrityMapper.map(ex)
            .map(code -> ApplicationExceptionResponses.from(CalendarException.of(code), req, "CalendarExceptionHandler"))
            .orElseGet(() -> ApplicationExceptionResponses.dataIntegrityConflict(ex, req, "CalendarExceptionHandler"));
    }

    @ExceptionHandler(OptimisticLockingFailureException.class)
    public ResponseEntity<ProblemDetail> onOptimisticLock(
        OptimisticLockingFailureException ex,
        HttpServletRequest req
    ) {
        return ApplicationExceptionResponses.from(
            CalendarException.of(CalendarErrorCode.CONCURRENT_UPDATE),
            req,
            "CalendarExceptionHandler"
        );
    }
}
