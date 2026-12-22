package gr.rtlan.schedule.common.exceptions;

/** Extension property names on RFC 9457 {@link org.springframework.http.ProblemDetail} bodies. */
public final class ProblemDetailConstants {

    /** Non-dereferenceable RFC 9457 problem type URI prefix; suffix is the snake_case error code. */
    public static final String PROBLEM_TYPE_PREFIX = "urn:schedule:problem:";

    public static final String ERROR_CODE = "errorCode";
    public static final String TRACE_ID = "traceId";
    public static final String TIMESTAMP = "timestamp";
    public static final String FIELD_ERRORS = "fieldErrors";
    public static final String META = "meta";
    public static final String RETRYABLE = "retryable";

    private ProblemDetailConstants() {
    }
}
