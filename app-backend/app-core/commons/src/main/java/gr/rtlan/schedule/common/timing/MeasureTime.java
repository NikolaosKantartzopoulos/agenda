package gr.rtlan.schedule.common.timing;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Marks a method for execution timing. In the {@code dev} profile, an aspect logs one line with
 * duration; {@code traceId} comes from the request MDC in the log pattern.
 * <p>
 * Use dotted labels for hierarchy, e.g. {@code @MeasureTime("finances.context.load")}.
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface MeasureTime {

    /**
     * Optional label in log output. When blank, {@link #logMethod()} controls whether the
     * declaring class and method name are used.
     */
    String value() default "";

    /**
     * When {@code true}, include {@code ClassName#methodName} in log messages (unless {@link #value()} is set).
     */
    boolean logMethod() default true;
}
