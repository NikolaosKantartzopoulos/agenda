package gr.rtlan.schedule.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.hibernate.autoconfigure.HibernatePropertiesCustomizer;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.logging.LogLevel;
import org.springframework.boot.logging.LoggingSystem;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import jakarta.annotation.PostConstruct;

/**
 * Dev-only Hibernate SQL logging when {@code app.logging.jpa-queries.enabled=true}.
 * Logs SQL statements and bind parameters only (no Spring JPA transaction noise).
 */
@Configuration
@Profile("dev")
@EnableConfigurationProperties(JpaQueryLoggingProperties.class)
@ConditionalOnProperty(prefix = "app.logging.jpa-queries", name = "enabled", havingValue = "true")
public class JpaQueryLoggingConfiguration {

    private static final Logger LOG = LoggerFactory.getLogger(JpaQueryLoggingConfiguration.class);

    @PostConstruct
    void enableSqlLogging() {
        LoggingSystem loggingSystem = LoggingSystem.get(ClassLoader.getSystemClassLoader());
        loggingSystem.setLogLevel("org.hibernate.SQL", LogLevel.DEBUG);
        loggingSystem.setLogLevel("org.hibernate.orm.jdbc.bind", LogLevel.TRACE);
        LOG.info("Hibernate SQL query logging enabled (app.logging.jpa-queries.enabled=true)");
    }

    @Bean
    HibernatePropertiesCustomizer jpaQueryLoggingHibernateCustomizer() {
        return hibernateProperties -> {
            hibernateProperties.put("hibernate.format_sql", true);
            hibernateProperties.put("hibernate.use_sql_comments", true);
        };
    }
}
