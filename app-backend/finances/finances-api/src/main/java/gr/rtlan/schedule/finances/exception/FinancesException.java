package gr.rtlan.schedule.finances.exception;

import java.util.Map;

import gr.rtlan.schedule.common.exceptions.ApplicationException;
import gr.rtlan.schedule.finances.error.FinancesApplicationError;

public class FinancesException extends ApplicationException {

    public FinancesException(FinancesApplicationError error) {
        super(error);
    }

    public FinancesException(FinancesApplicationError error, String userMessage) {
        super(error, userMessage);
    }

    private FinancesException(
        FinancesApplicationError error,
        String userMessage,
        Map<String, String> fieldErrors,
        Map<String, Object> meta,
        Map<String, Object> logContext,
        boolean retryable
    ) {
        super(error, userMessage, fieldErrors, meta, logContext, retryable, null);
    }

    public static FinancesException of(FinancesApplicationError error) {
        return new FinancesException(error);
    }

    public static FinancesException of(FinancesApplicationError error, String userMessage) {
        return new FinancesException(error, userMessage);
    }

    @Override
    public FinancesException withFields(Map<String, String> fieldErrorMap) {
        return copy(fieldErrorMap, getMeta(), getLogContext(), isRetryable());
    }

    @Override
    public FinancesException withMeta(Map<String, Object> metaMap) {
        return copy(getFieldErrors(), metaMap, getLogContext(), isRetryable());
    }

    @Override
    public FinancesException withLogContext(Map<String, Object> logContextMap) {
        return copy(getFieldErrors(), getMeta(), logContextMap, isRetryable());
    }

    @Override
    public FinancesException retryable(boolean retryableFlag) {
        return copy(getFieldErrors(), getMeta(), getLogContext(), retryableFlag);
    }

    public FinancesApplicationError getCode() {
        return (FinancesApplicationError) getError();
    }

    @Override
    protected FinancesException copy(
        Map<String, String> fieldErrors,
        Map<String, Object> meta,
        Map<String, Object> logContext,
        boolean retryable
    ) {
        return new FinancesException(getCode(), getUserMessage(), fieldErrors, meta, logContext, retryable);
    }
}
