package gr.rtlan.schedule.common.web

import jakarta.servlet.FilterChain
import org.slf4j.MDC
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.mock.web.MockHttpServletResponse
import spock.lang.Specification

class RequestTraceIdFilterSpec extends Specification {

    RequestTraceIdFilter filter = new RequestTraceIdFilter()

    def cleanup() {
        MDC.remove(TraceIdContext.MDC_KEY)
    }

    def "sets X-Trace-Id header and clears MDC after request"() {
        given:
        def request = new MockHttpServletRequest()
        def response = new MockHttpServletResponse()
        FilterChain chain = Mock()

        when:
        filter.doFilterInternal(request, response, chain)

        then:
        1 * chain.doFilter(request, response) >> {
            assert MDC.get(TraceIdContext.MDC_KEY) != null
        }
        response.getHeader('X-Trace-Id') != null
        MDC.get(TraceIdContext.MDC_KEY) == null
    }
}
