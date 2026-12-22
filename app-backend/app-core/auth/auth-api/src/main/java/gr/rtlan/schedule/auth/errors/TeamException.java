package gr.rtlan.schedule.auth.errors;

import java.util.Map;

import gr.rtlan.schedule.common.exceptions.ApplicationException;

public class TeamException extends ApplicationException {

    public TeamException(TeamErrorCode code) {
        super(code);
    }

    public TeamException(TeamErrorCode code, String userMessage) {
        super(code, userMessage);
    }

    private TeamException(
        TeamErrorCode code,
        String userMessage,
        Map<String, String> fieldErrors,
        Map<String, Object> meta,
        Map<String, Object> logContext,
        boolean retryable
    ) {
        super(code, userMessage, fieldErrors, meta, logContext, retryable, null);
    }

    public static TeamException of(TeamErrorCode code) {
        return new TeamException(code);
    }

    public static TeamException of(TeamErrorCode code, String userMessage) {
        return new TeamException(code, userMessage);
    }

    @Override
    public TeamException withFields(Map<String, String> fieldErrorMap) {
        return copy(fieldErrorMap, getMeta(), getLogContext(), isRetryable());
    }

    @Override
    public TeamException withMeta(Map<String, Object> metaMap) {
        return copy(getFieldErrors(), metaMap, getLogContext(), isRetryable());
    }

    @Override
    public TeamException withLogContext(Map<String, Object> logContextMap) {
        return copy(getFieldErrors(), getMeta(), logContextMap, isRetryable());
    }

    @Override
    public TeamException retryable(boolean retryableFlag) {
        return copy(getFieldErrors(), getMeta(), getLogContext(), retryableFlag);
    }

    public TeamErrorCode getCode() {
        return (TeamErrorCode) getError();
    }

    @Override
    protected TeamException copy(
        Map<String, String> fieldErrors,
        Map<String, Object> meta,
        Map<String, Object> logContext,
        boolean retryable
    ) {
        return new TeamException(getCode(), getUserMessage(), fieldErrors, meta, logContext, retryable);
    }
}
