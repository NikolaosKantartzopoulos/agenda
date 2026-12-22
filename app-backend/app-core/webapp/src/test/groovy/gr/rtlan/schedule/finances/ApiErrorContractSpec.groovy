package gr.rtlan.schedule.finances

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

import java.time.Instant

import ch.qos.logback.classic.Level
import ch.qos.logback.core.read.ListAppender
import gr.rtlan.schedule.auth.config.AuthRateLimitFilter
import gr.rtlan.schedule.auth.errors.TeamErrorCode
import gr.rtlan.schedule.auth.errors.TeamException
import gr.rtlan.schedule.auth.exceptions.JsonAuthHandlers
import gr.rtlan.schedule.auth.security.ActiveTeamContext
import gr.rtlan.schedule.auth.security.ActiveTeamMembershipService
import gr.rtlan.schedule.auth.security.TeamMembershipAuthorizationFilter
import gr.rtlan.schedule.auth.web.ActiveTeamIdArgumentResolver
import gr.rtlan.schedule.auth.web.CurrentUsernameArgumentResolver
import gr.rtlan.schedule.common.exceptions.GlobalExceptionHandler
import gr.rtlan.schedule.common.error.ApplicationError
import gr.rtlan.schedule.common.exceptions.ApiExceptionLogging
import gr.rtlan.schedule.common.exceptions.ApplicationException
import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses
import gr.rtlan.schedule.finances.exceptions.FinancesExceptionHandler
import gr.rtlan.schedule.health.api.HealthDailyLogCommandApi
import gr.rtlan.schedule.health.api.HealthDailyLogCommandRestApi
import gr.rtlan.schedule.notes.api.NotesApi
import gr.rtlan.schedule.notes.api.NotesUpdateRestApi
import gr.rtlan.schedule.notes.api.errors.NotesErrorCode
import gr.rtlan.schedule.notes.api.errors.NotesException
import gr.rtlan.schedule.notes.domain.NoteEntry
import gr.rtlan.schedule.notes.exceptions.NotesExceptionHandler
import gr.rtlan.schedule.notes.mapper.NoteMapper
import jakarta.validation.constraints.Min
import org.springframework.dao.DataIntegrityViolationException
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.mock.web.MockFilterChain
import org.springframework.mock.web.MockHttpServletRequest
import org.springframework.mock.web.MockHttpServletResponse
import org.springframework.security.access.AccessDeniedException
import org.springframework.security.authentication.InsufficientAuthenticationException
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.test.web.servlet.setup.MockMvcBuilders
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RestController
import spock.lang.Specification
import tools.jackson.databind.json.JsonMapper

class ApiErrorContractSpec extends Specification {

    private final UUID teamId = UUID.fromString('2029c9b9-bc4b-4e88-9bb4-567a15d75d5e')
    private final UUID noteId = UUID.fromString('d2c3711a-eeb3-4f54-81e6-97dc5654aa7f')
    private final NotesApi notes = Stub()
    private final ActiveTeamContext team = Stub {
        requireActiveTeamIdForCurrentUser() >> teamId
        requireCurrentUsername() >> 'reviewer'
    }

    def 'note mutations preserve the previous JSON response fields'() {
        given:
        def instant = Instant.parse('2026-03-15T12:00:00Z')
        def note = NoteEntry.builder().uuid(noteId).teamId(teamId).title('Groceries')
            .body('List').teamWideVisibility(true).archived(true).createdAt(instant).updatedAt(instant).build()
        notes.toggleNoteArchive(teamId, noteId) >> new NoteMapper().toMutationDto(note)
        def mvc = notesMvc()

        when:
        def result = mvc.perform(post('/api/v1/notes/{id}/toggle-archive', noteId))
            .andExpect(status().isOk()).andReturn()
        def json = JsonMapper.builder().build().readTree(result.response.contentAsString)

        then:
        (json.propertyNames() as Set) == (['uuid', 'title', 'body', 'teamWideVisibility',
            'teamId', 'createdAt', 'updatedAt', 'archived'] as Set)
        json.get('uuid').asString() == noteId.toString()
        json.get('archived').asBoolean()
        json.get('teamId').asString() == teamId.toString()
    }

    def 'typed and enriched errors preserve their problem code and keep log context private'() {
        given:
        def error = NotesException.of(NotesErrorCode.NOTE_NOT_FOUND)
        notes.toggleNoteArchive(teamId, noteId) >> { throw error }
        notes.updateNote(teamId, noteId, _) >> {
            throw error.withMeta([operation: 'update']).withLogContext([diagnostic: 'server-only'])
        }
        def mvc = notesMvc()

        expect:
        mvc.perform(post('/api/v1/notes/{id}/toggle-archive', noteId))
            .andExpect(status().isNotFound())
            .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
            .andExpect(jsonPath('$.type').value('urn:schedule:problem:note_not_found'))
            .andExpect(jsonPath('$.detail').value('Note entry not found'))
        mvc.perform(put('/api/v1/notes/{id}', noteId).contentType(MediaType.APPLICATION_JSON).content('{"title":"Groceries"}'))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath('$.errorCode').value('note_not_found'))
            .andExpect(jsonPath('$.meta.operation').value('update'))
            .andExpect(jsonPath('$.logContext').doesNotHaveJsonPath())
    }

    def 'validation returns all nested field errors and rejects invalid or missing parameters'() {
        given:
        def mvc = MockMvcBuilders.standaloneSetup(new HealthDailyLogCommandRestApi(Stub(HealthDailyLogCommandApi)),
            new TestController())
            .setCustomArgumentResolvers(new ActiveTeamIdArgumentResolver(team), new CurrentUsernameArgumentResolver(team))
            .setControllerAdvice(new GlobalExceptionHandler()).build()

        expect:
        mvc.perform(post('/api/v1/health/daily-logs').contentType(MediaType.APPLICATION_JSON)
            .content('{"cycling":{"movingTime":"bad"},"running":{"totalTime":"00:90:00"}}'))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath('$.errorCode').value('validation_error'))
            .andExpect(jsonPath('$.fieldErrors.logDate').exists())
            .andExpect(jsonPath('$.fieldErrors.nutrition').exists())
            .andExpect(jsonPath('$.fieldErrors["cycling.movingTime"]').exists())
            .andExpect(jsonPath('$.fieldErrors["running.totalTime"]').exists())
        notesMvc().perform(post('/api/v1/notes/invalid-id/toggle-archive'))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath('$.fieldErrors.noteId').value('invalid format'))
        mvc.perform(get('/test/window').param('windowDays', '0'))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath('$.fieldErrors.windowDays').exists())
        mvc.perform(get('/test/window'))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath('$.fieldErrors.windowDays').value('is required'))
    }

    def 'an unmapped database conflict uses the shared problem envelope'() {
        given:
        def mvc = MockMvcBuilders.standaloneSetup(new TestController())
            .setControllerAdvice(new FinancesExceptionHandler(), new GlobalExceptionHandler()).build()

        expect:
        mvc.perform(get('/test/conflict'))
            .andExpect(status().isConflict())
            .andExpect(content().contentType(MediaType.APPLICATION_PROBLEM_JSON))
            .andExpect(jsonPath('$.type').value('urn:schedule:problem:data_integrity'))
            .andExpect(jsonPath('$.detail').value('Operation conflicts with existing data'))
    }

    def 'security filter failures use flattened Problem Details fields'() {
        given:
        def request = new MockHttpServletRequest('GET', '/api/v1/notes')
        def unauthorized = new MockHttpServletResponse()
        def forbidden = new MockHttpServletResponse()
        def rateLimited = new MockHttpServletResponse()
        def noTeam = new MockHttpServletResponse()
        def chain = new MockFilterChain()
        def teamWithoutMembership = Stub(ActiveTeamContext) {
            requireActiveTeamIdForCurrentUser() >> { throw TeamException.of(TeamErrorCode.ACTIVE_TEAM_NOT_SET) }
        }
        SecurityContextHolder.context.authentication = UsernamePasswordAuthenticationToken.authenticated('reviewer', null, [])

        when:
        JsonAuthHandlers.unauthorized(request, unauthorized, new InsufficientAuthenticationException('unauthenticated'))
        JsonAuthHandlers.forbidden(request, forbidden, new AccessDeniedException('forbidden'))
        new AuthRateLimitFilter(0, 1, 15).doFilter(new MockHttpServletRequest('POST', '/api/v1/auth/login'), rateLimited, chain)
        new TeamMembershipAuthorizationFilter(Stub(ActiveTeamMembershipService), teamWithoutMembership)
            .doFilter(request, noTeam, chain)
        def responses = [unauthorized, forbidden, rateLimited, noTeam]
        def mapper = JsonMapper.builder().build()
        def problems = responses.collect { mapper.readTree(it.contentAsString) }
        def codes = ['auth_required', 'access_denied', 'auth_rate_limited', 'active_team_not_set']

        then:
        responses*.status == [401, 403, 429, 409]
        responses.every { it.contentType == MediaType.APPLICATION_PROBLEM_JSON_VALUE }
        problems.collect { it.get('errorCode').asString() } == codes
        problems.collect { it.get('type').asString() } == codes.collect { "urn:schedule:problem:$it".toString() }
        problems.every { it.get('traceId').asString() && it.get('detail').asString() }
        chain.request == null

        cleanup:
        SecurityContextHolder.clearContext()
    }

    def 'handled exceptions log by HTTP status without exposing log context to clients'() {
        given:
        def logger = LoggerFactory.getLogger(ApiExceptionLogging)
        def previousLevel = logger.level
        def appender = new ListAppender()
        appender.start()
        logger.level = Level.DEBUG
        logger.addAppender(appender)
        def request = new MockHttpServletRequest('GET', '/test/logging')

        when:
        def problems = [HttpStatus.BAD_REQUEST, HttpStatus.FORBIDDEN, HttpStatus.INTERNAL_SERVER_ERROR].collect { httpStatus ->
            def error = Stub(ApplicationError) {
                getHttpStatus() >> httpStatus
                getDescription() >> 'Public message'
                code() >> 'test_error'
            }
            def ex = new ApplicationException(error, new IllegalStateException('internal cause'))
                .withMeta([operation: 'review']).withLogContext([diagnostic: 'server-only'])
            ApplicationExceptionResponses.from(ex, request, 'test').body
        }

        then:
        appender.list*.level == [Level.DEBUG, Level.WARN, Level.ERROR]
        appender.list.every { it.formattedMessage.contains('operation=review') && it.formattedMessage.contains('diagnostic=server-only') }
        appender.list.last().throwableProxy.cause.message == 'internal cause'
        problems.every { it.properties.meta == [operation: 'review'] && !it.properties.containsKey('logContext') }

        cleanup:
        logger.detachAppender(appender)
        logger.level = previousLevel
        appender.stop()
    }

    private def notesMvc() {
        MockMvcBuilders.standaloneSetup(new NotesUpdateRestApi(notes))
            .setCustomArgumentResolvers(new ActiveTeamIdArgumentResolver(team))
            .setControllerAdvice(new NotesExceptionHandler(), new GlobalExceptionHandler()).build()
    }

    @RestController
    static class TestController {

        @GetMapping('/test/conflict')
        void conflict() {
            throw new DataIntegrityViolationException('unmapped storage constraint')
        }

        @GetMapping('/test/window')
        int window(@RequestParam('windowDays') @Min(1) int windowDays) {
            windowDays
        }
    }
}
