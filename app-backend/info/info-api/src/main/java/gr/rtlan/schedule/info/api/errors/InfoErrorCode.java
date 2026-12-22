package gr.rtlan.schedule.info.api.errors;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum InfoErrorCode implements ApplicationError {

    INFO_FORBIDDEN_NOT_ADMIN("Only app admins can manage seasonal produce data", HttpStatus.FORBIDDEN),
    INFO_ENTRY_ALREADY_EXISTS("An entry with that name already exists", HttpStatus.CONFLICT),
    INFO_ENTRY_NOT_FOUND("Season entry not found", HttpStatus.NOT_FOUND),
    INFO_BAD_REQUEST("Invalid request", HttpStatus.BAD_REQUEST);

    private final String description;
    private final HttpStatus httpStatus;

    @Override
    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
