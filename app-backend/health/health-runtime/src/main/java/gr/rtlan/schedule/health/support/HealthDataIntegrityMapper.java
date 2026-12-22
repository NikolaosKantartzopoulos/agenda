package gr.rtlan.schedule.health.support;

import gr.rtlan.schedule.health.api.errors.HealthErrorCode;
import gr.rtlan.schedule.health.api.errors.HealthException;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class HealthDataIntegrityMapper {

    private static final Pattern PG_UNIQUE_CONSTRAINT = Pattern.compile(
        "unique constraint \"([^\"]+)\"",
        Pattern.CASE_INSENSITIVE
    );

    private static final Map<String, HealthErrorCode> BY_CONSTRAINT = Map.of(
        "health_daily_logs_pkey", HealthErrorCode.DAILY_LOG_ALREADY_EXISTS
    );

    private HealthDataIntegrityMapper() {}

    public static Optional<HealthErrorCode> map(DataIntegrityViolationException ex) {
        if (ex == null) {
            return Optional.empty();
        }
        return constraintName(ex).map(name -> name.toLowerCase(Locale.ROOT)).map(BY_CONSTRAINT::get);
    }

    public static HealthException toHealthException(DataIntegrityViolationException ex) {
        return HealthException.of(map(ex).orElseThrow(() -> ex));
    }

    private static Optional<String> constraintName(DataIntegrityViolationException ex) {
        Throwable cause = ex.getCause();
        while (cause != null) {
            if (cause instanceof ConstraintViolationException cve && cve.getConstraintName() != null) {
                return Optional.of(cve.getConstraintName());
            }
            cause = cause.getCause();
        }
        String message = ex.getMostSpecificCause() != null
            ? ex.getMostSpecificCause().getMessage()
            : ex.getMessage();
        if (message == null) {
            return Optional.empty();
        }
        Matcher matcher = PG_UNIQUE_CONSTRAINT.matcher(message);
        if (matcher.find()) {
            return Optional.of(matcher.group(1));
        }
        return Optional.empty();
    }
}
