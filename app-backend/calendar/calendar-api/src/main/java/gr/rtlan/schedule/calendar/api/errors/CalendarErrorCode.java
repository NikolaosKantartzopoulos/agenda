package gr.rtlan.schedule.calendar.api.errors;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum CalendarErrorCode implements ApplicationError {

    VALIDATION_TEAM_ID_MISMATCH("Path teamId and body teamId must match", HttpStatus.BAD_REQUEST),
    SERIES_NOT_FOUND("Event series not found", HttpStatus.NOT_FOUND),
    SERIES_ALREADY_EXISTS("An event series with that title already exists", HttpStatus.CONFLICT),
    EVENT_NOT_FOUND("Event entry not found", HttpStatus.NOT_FOUND),
    PARTICIPANT_USER_NOT_FOUND("Participant user not found", HttpStatus.NOT_FOUND),
    VALIDATION_DATE_RANGE_INVALID("Date range is invalid", HttpStatus.BAD_REQUEST),
    EVENT_END_BEFORE_START("Event end time must be on or after the event start time", HttpStatus.BAD_REQUEST),
    CONCURRENT_UPDATE("Resource was updated elsewhere; refresh and try again", HttpStatus.CONFLICT);

    private final String description;
    private final HttpStatus httpStatus;
}
