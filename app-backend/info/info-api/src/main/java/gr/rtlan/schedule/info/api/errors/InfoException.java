package gr.rtlan.schedule.info.api.errors;

import gr.rtlan.schedule.common.exceptions.ApplicationException;

public class InfoException extends ApplicationException {

    public InfoException(InfoErrorCode code) {
        super(code);
    }

    public InfoException(InfoErrorCode code, String userMessage) {
        super(code, userMessage);
    }

    public static InfoException of(InfoErrorCode code) {
        return new InfoException(code);
    }

    public static InfoException of(InfoErrorCode code, String userMessage) {
        return new InfoException(code, userMessage);
    }

    public InfoErrorCode getCode() {
        return (InfoErrorCode) getError();
    }
}
