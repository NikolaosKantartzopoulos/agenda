package gr.rtlan.schedule.auth.exceptions;


import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.auth.errors.TeamException;
import gr.rtlan.schedule.auth.support.TeamDataIntegrityMapper;
import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;

import org.springframework.dao.DataIntegrityViolationException;

@RestControllerAdvice(basePackages = "gr.rtlan.schedule.auth")
@Order(0)
public class TeamExceptionHandler {

    @ExceptionHandler(TeamException.class)
    public ResponseEntity<ProblemDetail> onTeamException(TeamException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "TeamExceptionHandler");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ProblemDetail> onDataIntegrityViolation(
        DataIntegrityViolationException ex,
        HttpServletRequest req
    ) {
        return TeamDataIntegrityMapper.map(ex)
            .map(code -> ApplicationExceptionResponses.from(TeamException.of(code), req, "TeamExceptionHandler"))
            .orElseGet(() -> ApplicationExceptionResponses.dataIntegrityConflict(ex, req, "TeamExceptionHandler"));
    }
}
