package gr.rtlan.schedule.common.web;

import java.util.UUID;

import org.slf4j.MDC;

public final class TraceIdContext {

    public static final String MDC_KEY = "traceId";

    private TraceIdContext() {
    }

    public static String currentOrNew() {
        String traceId = MDC.get(MDC_KEY);
        if (traceId == null || traceId.isBlank()) {
            traceId = newTraceId();
            MDC.put(MDC_KEY, traceId);
        }
        return traceId;
    }

    public static String newTraceId() {
        return UUID.randomUUID().toString().replace("-", "");
    }
}
