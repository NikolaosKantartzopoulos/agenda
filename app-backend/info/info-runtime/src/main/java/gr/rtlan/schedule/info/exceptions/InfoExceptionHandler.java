package gr.rtlan.schedule.info.exceptions;


import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;
import gr.rtlan.schedule.info.api.errors.InfoException;

@RestControllerAdvice(basePackages = "gr.rtlan.schedule.info")
@Order(0)
public class InfoExceptionHandler {

    @ExceptionHandler(InfoException.class)
    public ResponseEntity<ProblemDetail> handleInfoException(InfoException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "InfoExceptionHandler");
    }
}
