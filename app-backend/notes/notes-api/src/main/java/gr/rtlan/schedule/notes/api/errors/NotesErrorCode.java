package gr.rtlan.schedule.notes.api.errors;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum NotesErrorCode implements ApplicationError {

    VALIDATION_TEAM_ID_MISMATCH("Path teamId and body teamId must match", HttpStatus.BAD_REQUEST),
    NOTE_NOT_FOUND("Note entry not found", HttpStatus.NOT_FOUND),
    FOLDER_NOT_FOUND("Note folder not found", HttpStatus.NOT_FOUND);

    private final String description;
    private final HttpStatus httpStatus;
}
