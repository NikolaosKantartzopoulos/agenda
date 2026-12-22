package gr.rtlan.schedule.integration

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

import com.jayway.jsonpath.JsonPath
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.context.annotation.Import
import org.springframework.http.MediaType
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import org.springframework.test.context.ActiveProfiles
import org.springframework.test.context.DynamicPropertyRegistry
import org.springframework.test.context.DynamicPropertySource
import org.springframework.test.web.servlet.MockMvc
import spock.lang.Specification

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles('test')
@Import(PostgresTestcontainersConfiguration)
abstract class IntegrationSpec extends Specification {

    protected static final String TEST_USER = 'integration-test'
    protected static final String TEST_PASSWORD = UUID.randomUUID().toString()
    private static final String TEST_PASSWORD_HASH = new BCryptPasswordEncoder(12).encode(TEST_PASSWORD)

    @Autowired
    MockMvc mockMvc

    @DynamicPropertySource
    static void seedProperties(DynamicPropertyRegistry registry) {
        registry.add('spring.flyway.placeholders.integration-test-password-hash', () -> TEST_PASSWORD_HASH)
    }

    protected def loginAsIntegrationTest() {
        def loginResult = mockMvc.perform(
            post('/api/v1/auth/login')
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"username":"${TEST_USER}","password":"${TEST_PASSWORD}"}""")
        )
            .andExpect(status().isOk())
            .andReturn()
        loginResult.response.cookies
    }

    protected static String readJson(String body, String path) {
        JsonPath.parse(body).read(path, String)
    }

    protected static String readJson(def mvcResult, String path) {
        readJson(mvcResult.response.contentAsString, path)
    }
}
