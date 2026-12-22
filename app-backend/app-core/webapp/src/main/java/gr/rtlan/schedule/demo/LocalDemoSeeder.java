package gr.rtlan.schedule.demo;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.sql.init.dependency.DependsOnDatabaseInitialization;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;

@Component
@DependsOnDatabaseInitialization
@ConditionalOnProperty(name = "app.demo.enabled", havingValue = "true")
@ConditionalOnProperty(name = "app.demo.seed.enabled", havingValue = "true")
@RequiredArgsConstructor
public class LocalDemoSeeder implements ApplicationRunner {

    private static final String DEMO_USERNAME = "admin";

    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwordEncoder;

    @Value("${DEMO_LOGIN_PASSWORD_FILE}")
    private String loginPasswordFile;

    @Override
    @Transactional
    public void run(ApplicationArguments args) throws IOException {
        String database = jdbc.queryForObject("SELECT current_database()", String.class);
        if (!"agenda_demo".equals(database)) {
            throw new IllegalStateException("Local demo seeding requires the agenda_demo database.");
        }

        String password = Files.readString(Path.of(loginPasswordFile));
        if (password.isBlank()) {
            throw new IllegalStateException("The generated demo login credential is empty.");
        }

        // Serialize first launches and keep the account and all sample records in one transaction.
        jdbc.execute("LOCK TABLE public.agenda_application_users, public.agenda_application_teams"
            + " IN SHARE ROW EXCLUSIVE MODE");
        var existing = jdbc.queryForList(
            "SELECT password FROM public.agenda_application_users WHERE username = ?", String.class, DEMO_USERNAME
        );
        if (!existing.isEmpty()) {
            if (!passwordEncoder.matches(password, existing.getFirst())) {
                throw new IllegalStateException("The demo login credential and database volumes do not match.");
            }
            return;
        }
        if (Boolean.TRUE.equals(jdbc.queryForObject("""
            SELECT EXISTS (SELECT 1 FROM public.agenda_application_users)
                OR EXISTS (SELECT 1 FROM public.agenda_application_teams)
            """, Boolean.class))) {
            throw new IllegalStateException("The local demo requires an empty database on first launch.");
        }

        UUID teamId = UUID.randomUUID();
        jdbc.update("INSERT INTO public.agenda_application_teams (team_id, team_name) VALUES (?, ?)",
            teamId, "Neighborhood Garden");
        jdbc.update("""
            INSERT INTO public.agenda_application_users
                (username, display_name, password, timezone, currently_active_team, fitness_active)
            VALUES (?, 'Demo visitor', ?, 'UTC', ?, TRUE)
            """, DEMO_USERNAME, passwordEncoder.encode(password), teamId);
        jdbc.update("""
            INSERT INTO public.agenda_user_teams (username, team_id, role, status)
            VALUES (?, ?, 'TEAM_ROLE_ADMIN', 'ACTIVE')
            """, DEMO_USERNAME, teamId);

        var sampleData = new ResourceDatabasePopulator(new ClassPathResource("demo/sample-data.sql"));
        jdbc.execute((ConnectionCallback<Void>) connection -> {
            sampleData.populate(connection);
            return null;
        });
    }
}
