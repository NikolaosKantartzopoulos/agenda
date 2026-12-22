package gr.rtlan.schedule.integration.auth

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

import gr.rtlan.schedule.auth.service.RefreshTokenServiceImpl
import gr.rtlan.schedule.integration.IntegrationSpec
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.http.MediaType
import org.springframework.test.util.ReflectionTestUtils

class AuthLoginIntegrationSpec extends IntegrationSpec {

    @Autowired
    RefreshTokenServiceImpl refreshTokenService

    def 'login sets auth cookies and me context returns the user'() {
        when:
        def loginResult = mockMvc.perform(
            post('/api/v1/auth/login')
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"username":"${TEST_USER}","password":"${TEST_PASSWORD}"}""")
        ).andReturn()

        then:
        loginResult.response.status == 200
        loginResult.response.getCookie('access_token') != null
        loginResult.response.getCookie('refresh_token') != null

        and:
        mockMvc.perform(
            get('/api/v1/auth/me/context')
                .cookie(loginResult.response.cookies)
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath('$.currentUser.username').value(TEST_USER))
            .andExpect(jsonPath('$.currentTeam.teamName').value('Integration Team'))
    }

    def 'login rejects bad credentials'() {
        expect:
        mockMvc.perform(
            post('/api/v1/auth/login')
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"username":"${TEST_USER}","password":"${UUID.randomUUID()}"}""")
        )
            .andExpect(status().isUnauthorized())
    }

    def 'refresh rotates cookies for an authenticated session'() {
        given:
        def loginResult = mockMvc.perform(
            post('/api/v1/auth/login')
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"username":"${TEST_USER}","password":"${TEST_PASSWORD}"}""")
        )
            .andExpect(status().isOk())
            .andExpect(cookie().exists('access_token'))
            .andExpect(cookie().exists('refresh_token'))
            .andReturn()

        when:
        def refreshResult = mockMvc.perform(
            post('/api/v1/auth/refresh')
                .cookie(loginResult.response.cookies)
        ).andReturn()

        then:
        refreshResult.response.status == 200
        refreshResult.response.getCookie('access_token') != null
        refreshResult.response.getCookie('refresh_token') != null

        and:
        mockMvc.perform(
            get('/api/v1/auth/me/context')
                .cookie(refreshResult.response.cookies)
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath('$.currentUser.username').value(TEST_USER))
    }

    def 'replaying a rotated refresh cookie does not kill the successor session'() {
        given:
        def loginResult = mockMvc.perform(
            post('/api/v1/auth/login')
                .contentType(MediaType.APPLICATION_JSON)
                .content("""{"username":"${TEST_USER}","password":"${TEST_PASSWORD}"}""")
        )
            .andExpect(status().isOk())
            .andReturn()
        def loginAccess = lastNonEmptyCookie(loginResult.response.cookies, 'access_token')
        def loginRefresh = lastNonEmptyCookie(loginResult.response.cookies, 'refresh_token')

        def refreshResult = mockMvc.perform(
            post('/api/v1/auth/refresh')
                .cookie(loginAccess, loginRefresh)
        )
            .andExpect(status().isOk())
            .andReturn()
        def newAccess = lastNonEmptyCookie(refreshResult.response.cookies, 'access_token')
        def newRefresh = lastNonEmptyCookie(refreshResult.response.cookies, 'refresh_token')
        clearIdempotentRefreshCache()

        when:
        def replay = mockMvc.perform(
            post('/api/v1/auth/refresh')
                .cookie(loginAccess, loginRefresh)
        ).andReturn()

        then:
        replay.response.status == 401

        and:
        mockMvc.perform(
            get('/api/v1/auth/me/context')
                .cookie(newAccess, newRefresh)
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath('$.currentUser.username').value(TEST_USER))
    }

    /**
     * The service is a CGLIB proxy ({@code @Transactional}), so Groovy {@code @field}
     * access cannot see the private cache declared on the target class.
     */
    private void clearIdempotentRefreshCache() {
        ReflectionTestUtils.getField(refreshTokenService, 'idempotentRefresh').invalidateAll()
    }

    private static jakarta.servlet.http.Cookie lastNonEmptyCookie(
        jakarta.servlet.http.Cookie[] cookies,
        String name
    ) {
        cookies.findAll { it.name == name && it.value }.last()
    }
}
