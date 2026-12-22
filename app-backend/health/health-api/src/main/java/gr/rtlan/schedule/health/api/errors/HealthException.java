package gr.rtlan.schedule.health.api.errors;

import gr.rtlan.schedule.common.exceptions.ApplicationException;

public class HealthException extends ApplicationException {

    public HealthException(HealthErrorCode code) {
        super(code);
    }

    public HealthException(HealthErrorCode code, String userMessage) {
        super(code, userMessage);
    }

    public static HealthException of(HealthErrorCode code) {
        return new HealthException(code);
    }

    public static HealthException of(HealthErrorCode code, String userMessage) {
        return new HealthException(code, userMessage);
    }

    public HealthErrorCode getCode() {
        return (HealthErrorCode) getError();
    }
}
