package gr.rtlan.schedule.info.security

import gr.rtlan.schedule.info.api.errors.InfoErrorCode
import gr.rtlan.schedule.info.api.errors.InfoException
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.context.SecurityContext
import org.springframework.security.core.context.SecurityContextHolder
import spock.lang.Specification

class InfoSeasonsAdminAuthorizationSpec extends Specification {

    def cleanup() {
        SecurityContextHolder.clearContext()
    }

    def "isAdmin matches configured usernames case-sensitively after trim"() {
        given:
        def authorization = new InfoSeasonsAdminAuthorization(' admin, editor ')

        expect:
        authorization.isAdmin('admin')
        authorization.isAdmin(' editor ')
        !authorization.isAdmin(null)
        !authorization.isAdmin('   ')
        !authorization.isAdmin('guest')
    }

    def "requireAdmin passes for configured admin user"() {
        given:
        def authorization = new InfoSeasonsAdminAuthorization('admin')
        SecurityContext context = SecurityContextHolder.createEmptyContext()
        context.authentication = new UsernamePasswordAuthenticationToken('admin', 'n/a', [])
        SecurityContextHolder.setContext(context)

        when:
        authorization.requireAdmin()

        then:
        noExceptionThrown()
    }

    def "requireAdmin rejects non-admin authenticated user"() {
        given:
        def authorization = new InfoSeasonsAdminAuthorization('admin')
        SecurityContext context = SecurityContextHolder.createEmptyContext()
        context.authentication = new UsernamePasswordAuthenticationToken('guest', 'n/a', [])
        SecurityContextHolder.setContext(context)

        when:
        authorization.requireAdmin()

        then:
        InfoException ex = thrown()
        ex.code == InfoErrorCode.INFO_FORBIDDEN_NOT_ADMIN
    }

    def "requireAdmin rejects missing authentication"() {
        given:
        def authorization = new InfoSeasonsAdminAuthorization('admin')

        when:
        authorization.requireAdmin()

        then:
        InfoException ex = thrown()
        ex.code == InfoErrorCode.INFO_BAD_REQUEST
    }
}
