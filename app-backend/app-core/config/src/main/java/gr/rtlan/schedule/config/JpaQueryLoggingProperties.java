package gr.rtlan.schedule.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.logging.jpa-queries")
public class JpaQueryLoggingProperties {

    /**
     * When {@code true}, log Hibernate SQL statements and bind parameters.
     * Only effective under the {@code dev} profile ({@link JpaQueryLoggingConfiguration}).
     */
    private boolean enabled = false;

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }
}
