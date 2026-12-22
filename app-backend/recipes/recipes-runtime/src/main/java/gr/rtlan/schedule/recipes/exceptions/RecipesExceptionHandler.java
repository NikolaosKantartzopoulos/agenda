package gr.rtlan.schedule.recipes.exceptions;


import jakarta.servlet.http.HttpServletRequest;

import org.springframework.core.annotation.Order;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;
import gr.rtlan.schedule.recipes.api.errors.RecipesException;

@RestControllerAdvice(basePackages = "gr.rtlan.schedule.recipes")
@Order(0)
public class RecipesExceptionHandler {

    @ExceptionHandler(RecipesException.class)
    public ResponseEntity<ProblemDetail> handle(RecipesException ex, HttpServletRequest req) {
        return ApplicationExceptionResponses.from(ex, req, "RecipesExceptionHandler");
    }
}
