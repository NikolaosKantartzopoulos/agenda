package gr.rtlan.schedule.health.api.errors;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum HealthErrorCode implements ApplicationError {

    DAILY_LOG_NOT_FOUND("Daily log not found", HttpStatus.NOT_FOUND),
    TEAM_NOT_FOUND("Team not found", HttpStatus.NOT_FOUND),
    DAILY_LOG_CHANGED("Daily log changed since it was opened. Reload the day and try again.", HttpStatus.CONFLICT),
    DAILY_LOG_ALREADY_EXISTS("Daily log already exists for this date", HttpStatus.CONFLICT),
    LOG_DATE_MISMATCH("Path date and body logDate must match", HttpStatus.BAD_REQUEST),
    FOOD_ENTRY_NOT_FOUND("Food entry not found", HttpStatus.NOT_FOUND),
    USER_TARGETS_NOT_FOUND("User targets not found", HttpStatus.NOT_FOUND),
    MACRO_RANGE_NOT_FOUND("Macro range not found", HttpStatus.NOT_FOUND),
    VALIDATION_REQUEST_REQUIRED("Request body is required", HttpStatus.BAD_REQUEST);

    private final String description;
    private final HttpStatus httpStatus;

    @Override
    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
