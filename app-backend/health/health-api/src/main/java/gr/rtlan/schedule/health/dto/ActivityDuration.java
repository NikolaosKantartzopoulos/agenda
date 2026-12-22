package gr.rtlan.schedule.health.dto;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import jakarta.validation.ReportAsSingleViolation;
import jakarta.validation.constraints.Pattern;

/** Optional activity duration accepted by the health log API. */
@Target({ElementType.FIELD, ElementType.METHOD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = {})
@ReportAsSingleViolation
@Pattern(regexp = "\\s*(?:[0-9]{1,15}:[0-5]?[0-9]:[0-5]?[0-9])?\\s*")
public @interface ActivityDuration {

    String message() default "must be a duration in HH:MM:SS format";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
