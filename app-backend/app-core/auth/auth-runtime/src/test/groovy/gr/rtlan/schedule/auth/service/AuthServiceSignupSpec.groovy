package gr.rtlan.schedule.auth.service

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser
import gr.rtlan.schedule.auth.dto.SignupRequestDto
import gr.rtlan.schedule.auth.error.AuthApplicationError
import gr.rtlan.schedule.auth.exception.AuthException
import gr.rtlan.schedule.auth.repository.AgendaApplicationUserRepository
import org.springframework.core.convert.ConversionService
import org.springframework.security.authentication.AuthenticationManager
import org.springframework.test.util.ReflectionTestUtils
import spock.lang.Specification

class AuthServiceSignupSpec extends Specification {

    def users = Mock(AgendaApplicationUserRepository)
    def conversion = Mock(ConversionService)
    def service = new AuthServiceImpl(users, Mock(AuthenticationManager),
        Mock(JwtTokenService), Mock(RefreshTokenService), conversion)
    def request = new SignupRequestDto('visitor', UUID.randomUUID().toString().take(12), null, null, 'UTC')

    def 'demo blocks signup before looking up or creating an account'() {
        given:
        ReflectionTestUtils.setField(service, 'demoEnabled', true)

        when:
        service.signup(request)

        then:
        def error = thrown(AuthException)
        error.error == AuthApplicationError.AUTH_SIGNUP_DISABLED
        0 * users._
        0 * conversion._
    }

    def 'standalone mode keeps the existing signup behavior'() {
        given:
        def user = new AgendaApplicationUser()

        when:
        service.signup(request)

        then:
        1 * users.findByUsername('visitor') >> Optional.empty()
        1 * conversion.convert(request, AgendaApplicationUser) >> user
        1 * users.save(user)
    }
}
