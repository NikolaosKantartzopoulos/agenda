package gr.rtlan.schedule.auth.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(AuthCookieProperties.class)
public class AuthCookieConfig {

    @Bean
    public AuthCookieFactory authCookieFactory(AuthCookieProperties props) {
        return new AuthCookieFactory(props);
    }
}
