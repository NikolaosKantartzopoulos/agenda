package gr.rtlan.schedule.integration

import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.testcontainers.service.connection.ServiceConnection
import org.springframework.context.annotation.Bean
import org.testcontainers.containers.PostgreSQLContainer
import org.testcontainers.utility.DockerImageName

@TestConfiguration(proxyBeanMethods = false)
class PostgresTestcontainersConfiguration {

    @Bean(destroyMethod = 'stop')
    @ServiceConnection
    PostgreSQLContainer<?> postgresContainer() {
        new PostgreSQLContainer<>(DockerImageName.parse('postgres:17'))
            .withDatabaseName('schedule')
            .withUsername('postgres')
            .withPassword(UUID.randomUUID().toString())
    }
}
