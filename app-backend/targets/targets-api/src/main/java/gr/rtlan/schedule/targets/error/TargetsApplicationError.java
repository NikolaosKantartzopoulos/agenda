package gr.rtlan.schedule.targets.error;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum TargetsApplicationError implements ApplicationError {

    TARGET_NOT_FOUND("Target not found", HttpStatus.NOT_FOUND),
    TARGET_PERIOD_INVALID("Invalid period (expected daily or longterm)", HttpStatus.BAD_REQUEST),
    TARGET_PERIOD_REQUIRED("Period is required (daily or longterm)", HttpStatus.BAD_REQUEST),
    TARGET_WEEKLY_UNSUPPORTED("Weekly goals are no longer supported", HttpStatus.BAD_REQUEST),
    TARGET_LONGTERM_ONLY("Only long-term goals can be marked as failed", HttpStatus.BAD_REQUEST),
    TARGET_FAILED_LOCKED("Target is marked as failed", HttpStatus.CONFLICT),
    TARGET_COMPLETED_LOCKED("Target is completed; use the completed goals page", HttpStatus.CONFLICT),
    TARGET_CONCURRENT_UPDATE("Goal was updated elsewhere; refresh and try again", HttpStatus.CONFLICT);

    private final String description;
    private final HttpStatus httpStatus;
}
