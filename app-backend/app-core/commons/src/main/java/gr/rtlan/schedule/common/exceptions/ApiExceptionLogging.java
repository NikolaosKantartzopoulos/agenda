package gr.rtlan.schedule.common.exceptions;

import java.util.Map;

import org.springframework.http.HttpStatus;

import lombok.extern.slf4j.Slf4j;

/**
 * Consistent log levels for handled API exceptions:
 * <ul>
 *   <li>5xx → error with stack trace</li>
 *   <li>403 → warn</li>
 *   <li>other 4xx → debug (full {@link ApplicationException} context at debug)</li>
 * </ul>
 */
@Slf4j
public final class ApiExceptionLogging {

    private ApiExceptionLogging() {
    }

    public static void handled(String source, String path, HttpStatus status, String code) {
        handled(source, path, status, code, null, null);
    }

    public static void handled(String source, String path, HttpStatus status, String code, Object traceId, Throwable cause) {
        if (status.is5xxServerError()) {
            if (cause != null) {
                LOG.error("{} path={} code={} traceId={}", source, path, code, traceId, cause);
            } else {
                LOG.error("{} path={} code={} traceId={}", source, path, code, traceId);
            }
            return;
        }
        if (status == HttpStatus.FORBIDDEN) {
            LOG.warn("{} path={} code={}", source, path, code);
            return;
        }
        LOG.debug("{} path={} code={}", source, path, code);
    }

    public static void handledApplicationException(
        String source,
        String path,
        HttpStatus status,
        String code,
        Object traceId,
        ApplicationException ex
    ) {
        Map<String, Object> logContext = ex.getLogContext();
        Map<String, Object> meta = ex.getMeta();
        boolean hasDiagnostics = !logContext.isEmpty() || !meta.isEmpty();

        if (status.is5xxServerError()) {
            if (hasDiagnostics) {
                LOG.error(
                    "{} path={} code={} traceId={} publicMessage={} meta={} logContext={}",
                    source, path, code, traceId, ex.getPublicMessage(), meta, logContext, ex
                );
            } else {
                LOG.error("{} path={} code={} traceId={} publicMessage={}", source, path, code, traceId, ex.getPublicMessage(), ex);
            }
            return;
        }
        if (status == HttpStatus.FORBIDDEN) {
            if (hasDiagnostics) {
                LOG.warn(
                    "{} path={} code={} traceId={} publicMessage={} meta={} logContext={}",
                    source, path, code, traceId, ex.getPublicMessage(), meta, logContext
                );
            } else {
                LOG.warn("{} path={} code={} traceId={} publicMessage={}", source, path, code, traceId, ex.getPublicMessage());
            }
            return;
        }
        if (hasDiagnostics) {
            LOG.debug(
                "{} path={} code={} traceId={} publicMessage={} meta={} logContext={}",
                source, path, code, traceId, ex.getPublicMessage(), meta, logContext
            );
        } else {
            LOG.debug("{} path={} code={} traceId={} publicMessage={}", source, path, code, traceId, ex.getPublicMessage());
        }
    }

    public static void warn(String source, String path, String code, Object traceId, Throwable cause) {
        if (cause != null) {
            LOG.warn("{} path={} code={} traceId={}", source, path, code, traceId, cause);
        } else {
            LOG.warn("{} path={} code={} traceId={}", source, path, code, traceId);
        }
    }
}
