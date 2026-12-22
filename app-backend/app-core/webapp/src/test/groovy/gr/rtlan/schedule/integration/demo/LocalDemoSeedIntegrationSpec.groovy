package gr.rtlan.schedule.integration.demo

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

import gr.rtlan.schedule.demo.LocalDemoSeeder
import gr.rtlan.schedule.schedulers.demo.DemoDateRolloverJob
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.testcontainers.service.connection.ServiceConnection
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Import
import org.springframework.context.ApplicationContextInitializer
import org.springframework.context.ConfigurableApplicationContext
import org.springframework.core.env.SystemEnvironmentPropertySource
import org.springframework.http.MediaType
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.test.context.ActiveProfiles
import org.springframework.test.context.ContextConfiguration
import org.springframework.test.context.DynamicPropertyRegistry
import org.springframework.test.context.DynamicPropertySource
import org.springframework.test.web.servlet.MockMvc
import org.testcontainers.containers.PostgreSQLContainer
import org.testcontainers.utility.DockerImageName
import spock.lang.Specification

import java.nio.file.Files
import java.nio.file.Path

@SpringBootTest(properties = 'spring.flyway.locations=classpath:db/migration')
@AutoConfigureMockMvc
@ActiveProfiles('test')
@Import(LocalDemoDatabase)
@ContextConfiguration(initializers = DemoComposeEnvironment)
class LocalDemoSeedIntegrationSpec extends Specification {

    private static final String DEMO_PASSWORD = UUID.randomUUID().toString().take(12)
    private static final Path LOGIN_FILE = Files.writeString(Files.createTempFile('agenda-demo-login-', '.tmp'), DEMO_PASSWORD)

    @Autowired
    JdbcTemplate jdbc

    @Autowired
    MockMvc mockMvc

    @Autowired
    LocalDemoSeeder seeder

    @Autowired
    DemoDateRolloverJob dateRolloverJob

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add('DEMO_LOGIN_PASSWORD_FILE', () -> LOGIN_FILE.toString())
    }

    def cleanupSpec() {
        Files.deleteIfExists(LOGIN_FILE)
    }

    def 'a fresh demo has sample records and accepts its generated login with signup disabled'() {
        expect:
        dateRolloverJob != null
        jdbc.queryForObject('SELECT count(*) FROM public.agenda_application_users', Long) == 1
        jdbc.queryForObject('SELECT count(*) FROM public.financial_transactions', Long) == 3
        jdbc.queryForObject('SELECT count(*) FROM public.health_daily_logs', Long) == 2
        jdbc.queryForObject('SELECT count(*) FROM public.event_entries', Long) == 2
        jdbc.queryForObject('SELECT count(*) FROM public.shopping_item', Long) == 3
        jdbc.queryForObject('SELECT count(*) FROM public.demo_date_rollover_runs', Long) == 1

        and:
        mockMvc.perform(post('/api/v1/auth/login')
            .contentType(MediaType.APPLICATION_JSON)
            .content("""{"username":"admin","password":"${DEMO_PASSWORD}"}"""))
            .andExpect(status().isOk())

        and:
        mockMvc.perform(post('/api/v1/auth/signup')
            .contentType(MediaType.APPLICATION_JSON)
            .content("""{"username":"visitor","password":"${DEMO_PASSWORD}","timezone":"UTC"}"""))
            .andExpect(status().isForbidden())

        when:
        jdbc.update('UPDATE public.note_entry SET title = ?', 'Edited sample note')
        seeder.run(null)

        then:
        jdbc.queryForObject('SELECT title FROM public.note_entry', String) == 'Edited sample note'
        jdbc.queryForObject('SELECT count(*) FROM public.financial_transactions', Long) == 3
    }

    def 'the local monitoring profile can scrape dashboard metrics without per-user counters'() {
        given:
        mockMvc.perform(get('/actuator/health'))
            .andExpect(status().isOk())

        when:
        def metrics = mockMvc.perform(get('/actuator/prometheus'))
            .andExpect(status().isOk())
            .andReturn().response.contentAsString

        then:
        metrics.contains('http_server_requests_seconds_count{')
        metrics.contains('http_server_requests_seconds_sum{')
        metrics.contains('jvm_memory_used_bytes{')
        !metrics.contains('schedule_http_requests_total')
    }

    static class DemoComposeEnvironment implements ApplicationContextInitializer<ConfigurableApplicationContext> {
        @Override
        void initialize(ConfigurableApplicationContext context) {
            context.environment.propertySources.addFirst(new SystemEnvironmentPropertySource('demo-systemEnvironment', [
                APP_DEMO_ENABLED: 'true',
                APP_DEMO_SEED_ENABLED: 'true',
                APP_DEMO_DATEROLLOVER_ENABLED: 'true',
                APP_DEMO_DATEROLLOVER_CRON: '-',
                APP_METRICS_PER_USER_ENABLED: 'false',
            ]))
        }
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class LocalDemoDatabase {
        @Bean(destroyMethod = 'stop')
        @ServiceConnection
        PostgreSQLContainer<?> demoDatabase() {
            new PostgreSQLContainer<>(DockerImageName.parse('postgres:17'))
                .withDatabaseName('agenda_demo')
                .withUsername('postgres')
                .withPassword(UUID.randomUUID().toString())
        }
    }
}
