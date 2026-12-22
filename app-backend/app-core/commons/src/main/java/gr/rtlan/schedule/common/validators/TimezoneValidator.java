package gr.rtlan.schedule.common.validators;

import java.time.ZoneId;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class TimezoneValidator implements ConstraintValidator<ValidTimezone, String> {
    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) return false;
        try {
            ZoneId.of(value.trim());
            return true;
        } catch (Exception e) {
            return false;
        }
    }
}
