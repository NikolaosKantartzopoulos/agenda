package gr.rtlan.schedule.common.web

import org.slf4j.MDC
import spock.lang.Specification

class TraceIdContextSpec extends Specification {

    def cleanup() {
        MDC.remove(TraceIdContext.MDC_KEY)
    }

    def "newTraceId returns 32-char hex without dashes"() {
        when:
        String traceId = TraceIdContext.newTraceId()

        then:
        traceId.length() == 32
        !traceId.contains('-')
    }

    def "currentOrNew returns existing MDC trace id"() {
        given:
        MDC.put(TraceIdContext.MDC_KEY, 'existing-trace')

        expect:
        TraceIdContext.currentOrNew() == 'existing-trace'
    }

    def "currentOrNew generates and stores trace id when MDC is empty"() {
        when:
        String traceId = TraceIdContext.currentOrNew()

        then:
        traceId != null
        !traceId.isBlank()
        MDC.get(TraceIdContext.MDC_KEY) == traceId
    }

    def "currentOrNew replaces blank MDC value"() {
        given:
        MDC.put(TraceIdContext.MDC_KEY, '   ')

        when:
        String traceId = TraceIdContext.currentOrNew()

        then:
        traceId != '   '
        MDC.get(TraceIdContext.MDC_KEY) == traceId
    }
}
