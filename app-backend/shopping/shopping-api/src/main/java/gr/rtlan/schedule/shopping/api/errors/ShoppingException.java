package gr.rtlan.schedule.shopping.api.errors;

import java.util.Map;

import gr.rtlan.schedule.common.exceptions.ApplicationException;

public class ShoppingException extends ApplicationException {

    public ShoppingException(ShoppingErrorCode code) {
        super(code);
    }

    public ShoppingException(ShoppingErrorCode code, String userMessage) {
        super(code, userMessage);
    }

    private ShoppingException(
        ShoppingErrorCode code,
        String userMessage,
        Map<String, String> fieldErrors,
        Map<String, Object> meta,
        Map<String, Object> logContext,
        boolean retryable
    ) {
        super(code, userMessage, fieldErrors, meta, logContext, retryable, null);
    }

    public static ShoppingException of(ShoppingErrorCode code) {
        return new ShoppingException(code);
    }

    public static ShoppingException of(ShoppingErrorCode code, String userMessage) {
        return new ShoppingException(code, userMessage);
    }

    @Override
    public ShoppingException withFields(Map<String, String> fieldErrorMap) {
        return copy(fieldErrorMap, getMeta(), getLogContext(), isRetryable());
    }

    @Override
    public ShoppingException withMeta(Map<String, Object> metaMap) {
        return copy(getFieldErrors(), metaMap, getLogContext(), isRetryable());
    }

    @Override
    public ShoppingException withLogContext(Map<String, Object> logContextMap) {
        return copy(getFieldErrors(), getMeta(), logContextMap, isRetryable());
    }

    @Override
    public ShoppingException retryable(boolean retryableFlag) {
        return copy(getFieldErrors(), getMeta(), getLogContext(), retryableFlag);
    }

    public ShoppingErrorCode getCode() {
        return (ShoppingErrorCode) getError();
    }

    @Override
    protected ShoppingException copy(
        Map<String, String> fieldErrors,
        Map<String, Object> meta,
        Map<String, Object> logContext,
        boolean retryable
    ) {
        return new ShoppingException(getCode(), getUserMessage(), fieldErrors, meta, logContext, retryable);
    }
}
