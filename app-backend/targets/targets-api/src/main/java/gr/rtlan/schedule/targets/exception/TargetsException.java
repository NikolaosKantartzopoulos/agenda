package gr.rtlan.schedule.targets.exception;

import gr.rtlan.schedule.common.exceptions.ApplicationException;
import gr.rtlan.schedule.targets.error.TargetsApplicationError;

public class TargetsException extends ApplicationException {

    public TargetsException(TargetsApplicationError error) {
        super(error);
    }

    public TargetsException(TargetsApplicationError error, String message) {
        super(error, message);
    }
}
