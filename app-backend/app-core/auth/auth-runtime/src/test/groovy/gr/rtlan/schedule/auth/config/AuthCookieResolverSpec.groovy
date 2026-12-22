package gr.rtlan.schedule.auth.config

import java.time.Instant

import gr.rtlan.schedule.auth.service.JwtTokenService
import io.jsonwebtoken.Claims
import jakarta.servlet.http.Cookie
import jakarta.servlet.http.HttpServletRequest
import spock.lang.Specification

class AuthCookieResolverSpec extends Specification {

    AuthCookieProperties props = new AuthCookieProperties()
    JwtTokenService jwt = Mock()
    AuthCookieResolver resolver = new AuthCookieResolver(props, jwt)

    def "prefers the refresh cookie with the newest iat when duplicates are present"() {
        given:
        def oldTok = 'old.refresh.jwt'
        def newTok = 'new.refresh.jwt'
        def req = Mock(HttpServletRequest) {
            getCookies() >> ([
                new Cookie('refresh_token', oldTok),
                new Cookie('refresh_token', newTok),
            ] as Cookie[])
        }
        def oldClaims = Mock(Claims) {
            getIssuedAt() >> Date.from(Instant.parse('2026-01-01T00:00:00Z'))
        }
        def newClaims = Mock(Claims) {
            getIssuedAt() >> Date.from(Instant.parse('2026-01-02T00:00:00Z'))
        }

        when:
        def chosen = resolver.resolveRefreshToken(req)

        then:
        1 * jwt.parseAndValidate(oldTok) >> oldClaims
        1 * jwt.parseAndValidate(newTok) >> newClaims
        chosen == newTok
    }
}
