package gr.rtlan.schedule.common.exceptions;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.core.MethodParameter;
import org.springframework.validation.BindException;
import org.springframework.validation.Errors;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.validation.method.ParameterErrors;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import jakarta.validation.ConstraintViolationException;

final class ValidationErrors {

    private ValidationErrors() {}

    static Map<String, String> collect(Exception ex) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        if (ex instanceof MethodArgumentNotValidException manv) {
            collectBindingResult(manv.getBindingResult(), fieldErrors);
        } else if (ex instanceof BindException be) {
            collectBindingResult(be.getBindingResult(), fieldErrors);
        } else if (ex instanceof ConstraintViolationException cve) {
            cve.getConstraintViolations().forEach(violation ->
                put(fieldErrors, violation.getPropertyPath().toString(), violation.getMessage()));
        } else if (ex instanceof HandlerMethodValidationException validation) {
            validation.getParameterValidationResults().forEach(result -> {
                if (result instanceof ParameterErrors errors) {
                    collectBindingResult(errors, fieldErrors);
                } else {
                    String name = parameterName(result.getMethodParameter());
                    result.getResolvableErrors().forEach(error -> put(fieldErrors, name, error.getDefaultMessage()));
                }
            });
            validation.getCrossParameterValidationResults().forEach(error ->
                put(fieldErrors, "request", error.getDefaultMessage()));
        } else if (ex instanceof MethodArgumentTypeMismatchException mismatch) {
            put(fieldErrors, mismatch.getName(), "invalid format");
        } else if (ex instanceof MissingServletRequestParameterException missing) {
            put(fieldErrors, missing.getParameterName(), "is required");
        }
        return fieldErrors;
    }

    static String summaryMessage(Map<String, String> fieldErrors) {
        if (fieldErrors.isEmpty()) {
            return "Validation failed";
        }
        Map.Entry<String, String> first = fieldErrors.entrySet().iterator().next();
        return first.getKey() + " " + first.getValue();
    }

    private static String parameterName(MethodParameter parameter) {
        RequestParam query = parameter.getParameterAnnotation(RequestParam.class);
        if (query != null) {
            return firstNonBlank(query.name(), query.value(), parameter.getParameterName());
        }
        PathVariable path = parameter.getParameterAnnotation(PathVariable.class);
        if (path != null) {
            return firstNonBlank(path.name(), path.value(), parameter.getParameterName());
        }
        return parameter.getParameterName();
    }

    private static String firstNonBlank(String name, String alias, String fallback) {
        if (!name.isBlank()) {
            return name;
        }
        return alias.isBlank() ? fallback : alias;
    }

    private static void collectBindingResult(Errors result, Map<String, String> fieldErrors) {
        result.getFieldErrors().forEach(fieldError ->
            put(fieldErrors, fieldError.getField(), fieldError.getDefaultMessage()));
        result.getGlobalErrors().forEach(objectError ->
            put(fieldErrors, objectError.getObjectName(), objectError.getDefaultMessage()));
    }

    private static void put(Map<String, String> fieldErrors, String field, String message) {
        String key = field == null || field.isBlank() ? "request" : field;
        String value = (message == null || message.isBlank()) ? "invalid" : message;
        fieldErrors.merge(key, value, (existing, incoming) -> existing + "; " + incoming);
    }
}
