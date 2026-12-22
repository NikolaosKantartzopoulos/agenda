package gr.rtlan.schedule.notes.api.errors;

import gr.rtlan.schedule.common.exceptions.ApplicationException;

public class NotesException extends ApplicationException {

    public NotesException(NotesErrorCode code) {
        super(code);
    }

    public NotesException(NotesErrorCode code, String userMessage) {
        super(code, userMessage);
    }

    public static NotesException of(NotesErrorCode code) {
        return new NotesException(code);
    }

    public static NotesException of(NotesErrorCode code, String userMessage) {
        return new NotesException(code, userMessage);
    }

    public NotesErrorCode getCode() {
        return (NotesErrorCode) getError();
    }
}
