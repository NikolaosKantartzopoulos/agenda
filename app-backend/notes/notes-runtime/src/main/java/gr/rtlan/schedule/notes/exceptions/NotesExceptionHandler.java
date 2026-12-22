package gr.rtlan.schedule.notes.exceptions;


import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;
import gr.rtlan.schedule.notes.api.errors.NotesException;

@RestControllerAdvice(basePackages = "gr.rtlan.schedule.notes")
@Order(0)
public class NotesExceptionHandler {

    @ExceptionHandler(NotesException.class)
    public ResponseEntity<ProblemDetail> handle(NotesException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "NotesExceptionHandler");
    }
}
