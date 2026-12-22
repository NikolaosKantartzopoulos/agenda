package gr.rtlan.schedule.auth.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

@ConfigurationProperties(prefix = "app.auth.cookies")
@Getter
@Setter
public class AuthCookieProperties {
    /** e.g. ".example.com"; leave null/blank for host-only in dev */
    private String domain;
    private String path = "/";
    private String accessTokenName = "access_token";
    private String refreshTokenName = "refresh_token";
    /** "Lax" or "None" */
    private String sameSite = "Lax";
    private boolean secure = false;
    private Duration accessTtl = Duration.ofMinutes(10);
    private Duration refreshTtl = Duration.ofDays(60);

    public void setDomain(String domain) { this.domain = (domain != null && domain.isBlank()) ? null : domain; }

    public void setPath(String path) { this.path = (path == null || path.isBlank()) ? "/" : path; }
}
