package gr.rtlan.schedule.auth.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;

import gr.rtlan.schedule.auth.metrics.UserRequestMetricsFilter;
import io.micrometer.core.instrument.MeterRegistry;

@Configuration
public class UserRequestMetricsConfig {

    @Bean
    public UserRequestMetricsFilter userRequestMetricsFilter(
        MeterRegistry meterRegistry,
        @Value("${app.metrics.per-user.enabled:true}") boolean enabled
    ) {
        return new UserRequestMetricsFilter(meterRegistry, enabled);
    }

    /**
     * Runs as late as possible (just before the dispatcher) so the username is still available when the
     * request completes. Registering inside the Spring Security filter chain cleared the context too early.
     */
    @Bean
    public FilterRegistrationBean<UserRequestMetricsFilter> userRequestMetricsFilterRegistration(
        UserRequestMetricsFilter filter
    ) {
        FilterRegistrationBean<UserRequestMetricsFilter> registration = new FilterRegistrationBean<>(filter);
        registration.setOrder(Ordered.LOWEST_PRECEDENCE);
        // Servlet mapping: /api/v1/* matches only one segment (not /api/v1/foo/bar).
        // Use /* and let the filter narrow to /api/v1/ in shouldNotFilter.
        registration.addUrlPatterns("/*");
        return registration;
    }
}
