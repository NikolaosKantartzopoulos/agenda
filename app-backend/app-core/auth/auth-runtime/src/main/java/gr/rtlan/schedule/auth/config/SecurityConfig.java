package gr.rtlan.schedule.auth.config;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import gr.rtlan.schedule.auth.exceptions.JsonAuthHandlers;
import gr.rtlan.schedule.auth.security.TeamMembershipAuthorizationFilter;
import gr.rtlan.schedule.auth.service.AgendaApplicationUserDetailsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
@Slf4j
public class SecurityConfig {

    private final AgendaApplicationUserDetailsService uds;
    private final JwtTokenFilter jwtTokenFilter;
    private final TeamMembershipAuthorizationFilter teamMembershipAuthorizationFilter;
    private final AuthRateLimitFilter authRateLimitFilter;

    /**
     * Comma-separated list of allowed origins (exact origins required if allowCredentials=true).
     * Prod: single FE origin only (e.g. https://schedule.example.com). Dev: leave unset to use local defaults.
     */
    @Value("${app.cors.allowed-origins:}")
    private String corsAllowedOriginsProp;

    @Value("${app.actuator.metrics.username:prometheus}")
    private String actuatorMetricsUsername;

    /** When blank (local/dev), prometheus/metrics stay permitAll. Prod sets via Secret. */
    @Value("${app.actuator.metrics.password:}")
    private String actuatorMetricsPassword;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public AuthenticationManager authenticationManager() {
        DaoAuthenticationProvider authenticationProvider =
            new DaoAuthenticationProvider(uds);
        authenticationProvider.setPasswordEncoder(passwordEncoder());
        return new ProviderManager(authenticationProvider);
    }

    /** Keep rate limiting inside the Security filter chain only (avoid double counting). */
    @Bean
    public FilterRegistrationBean<AuthRateLimitFilter> authRateLimitFilterRegistration(
        AuthRateLimitFilter filter
    ) {
        FilterRegistrationBean<AuthRateLimitFilter> registration = new FilterRegistrationBean<>(filter);
        registration.setEnabled(false);
        return registration;
    }

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    public SecurityFilterChain actuatorHealthSecurityFilterChain(HttpSecurity http) throws Exception {
        return http
            .securityMatcher("/actuator/health", "/actuator/health/**")
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
            .build();
    }

    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE + 1)
    public SecurityFilterChain actuatorMetricsSecurityFilterChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher(
                "/actuator/prometheus",
                "/actuator/prometheus/**",
                "/actuator/metrics",
                "/actuator/metrics/**"
            )
            .csrf(AbstractHttpConfigurer::disable)
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        if (actuatorMetricsPassword == null || actuatorMetricsPassword.isBlank()) {
            LOG.info("Actuator metrics/prometheus: permitAll (no app.actuator.metrics.password)");
            http.authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        } else {
            LOG.info("Actuator metrics/prometheus: HTTP Basic required (user={})", actuatorMetricsUsername);
            UserDetails scrapeUser = User.withUsername(actuatorMetricsUsername)
                .password(passwordEncoder().encode(actuatorMetricsPassword))
                .roles("ACTUATOR")
                .build();
            http
                .httpBasic(Customizer.withDefaults())
                .userDetailsService(new InMemoryUserDetailsManager(scrapeUser))
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated());
        }

        return http.build();
    }

    @Bean
    @Order(1)
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(AbstractHttpConfigurer::disable)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // public auth endpoints (narrow — do not leave entire /auth subtree open for POST)
                .requestMatchers(HttpMethod.POST, "/api/v1/auth/login").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/auth/signup").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/auth/refresh").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/v1/auth/logout").permitAll()
                // everything else requires auth
                .anyRequest().authenticated()
            )
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint(JsonAuthHandlers::unauthorized) // 401 JSON
                .accessDeniedHandler(JsonAuthHandlers::forbidden)         // 403 JSON
            )
            // Register JWT first so relative addFilterBefore/After have a known order (Spring Security 7).
            .addFilterBefore(jwtTokenFilter, UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(authRateLimitFilter, JwtTokenFilter.class)
            .addFilterAfter(teamMembershipAuthorizationFilter, JwtTokenFilter.class)
            .build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        List<String> allowed = parseAllowedOrigins(corsAllowedOriginsProp);
        LOG.info("Configured CORS allowed origins: " + allowed);
        if (allowed.isEmpty()) {
            // Allow local frontend development on loopback.
            allowed = List.of(
                "http://localhost:31310",
                "http://127.0.0.1:31310",
                "http://localhost:31410",
                "http://127.0.0.1:31410",
                "http://localhost:33300"
            );
        }

        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(allowed); // must be explicit if allowCredentials=true
        cfg.setAllowCredentials(true);
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("Content-Type", "Accept", "X-Requested-With", "Authorization"));
        cfg.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cfg);
        return source;
    }

    private static List<String> parseAllowedOrigins(String prop) {
        if (prop == null || prop.isBlank()) return List.of();
        return Arrays.stream(prop.split(","))
            .map(String::trim)
            .filter(origin -> !origin.isBlank())
            .collect(Collectors.toList());
    }
}
