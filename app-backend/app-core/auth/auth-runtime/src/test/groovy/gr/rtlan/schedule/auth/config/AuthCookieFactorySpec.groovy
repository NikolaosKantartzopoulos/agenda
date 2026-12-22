package gr.rtlan.schedule.auth.config

import spock.lang.Specification

class AuthCookieFactorySpec extends Specification {

    def "emits host-only and domain eviction cookies when a domain is configured"() {
        given:
        def props = new AuthCookieProperties()
        props.domain = 'schedule.example.com'
        props.path = '/'
        def factory = new AuthCookieFactory(props)

        when:
        def cookies = factory.allEvictionCookies()
        def refresh = cookies.findAll { it.name == 'refresh_token' }

        then:
        refresh.size() == 2
        refresh*.domain.contains('schedule.example.com')
        refresh.any { it.domain == null || it.domain.isBlank() }
    }

    def "emits a single host-only eviction cookie when domain is unset"() {
        given:
        def props = new AuthCookieProperties()
        props.domain = null
        props.path = '/'
        def factory = new AuthCookieFactory(props)

        when:
        def refresh = factory.allEvictionCookies().findAll { it.name == 'refresh_token' }

        then:
        refresh.size() == 1
        refresh[0].domain == null || refresh[0].domain.isBlank()
    }
}
