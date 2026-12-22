package gr.rtlan.schedule.auth.exception;

import gr.rtlan.schedule.auth.error.AuthApplicationError;
import gr.rtlan.schedule.common.exceptions.ApplicationException;

public class AuthException extends ApplicationException {

    public AuthException(AuthApplicationError error) {
        super(error);
    }

    public AuthException(AuthApplicationError error, String message) {
        super(error, message);
    }

    public AuthException(AuthApplicationError error, Throwable cause) {
        super(error, cause);
    }

    public AuthException(AuthApplicationError error, String message, Throwable cause) {
        super(error, message, cause);
    }
}
