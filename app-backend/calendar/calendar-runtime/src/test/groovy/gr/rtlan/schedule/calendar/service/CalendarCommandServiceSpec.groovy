package gr.rtlan.schedule.calendar.service

import gr.rtlan.schedule.auth.security.ActiveTeamContext
import gr.rtlan.schedule.calendar.converter.context.CreateEventEntryContext
import gr.rtlan.schedule.calendar.domain.EventEntry
import gr.rtlan.schedule.calendar.dto.EventEntryWriteRequest
import gr.rtlan.schedule.calendar.mapper.CalendarMapper
import gr.rtlan.schedule.calendar.notice.CalendarScheduleChangeNotice
import gr.rtlan.schedule.calendar.repo.EventEntryRepository
import gr.rtlan.schedule.calendar.repo.EventEntrySeriesRepository
import gr.rtlan.schedule.calendar.repo.EventEntryUserRepository
import gr.rtlan.schedule.calendar.validator.CalendarAccessValidator
import gr.rtlan.schedule.calendar.validator.EventEndAfterStartValidator
import org.springframework.context.ApplicationEventPublisher
import org.springframework.core.convert.ConversionService
import spock.lang.Specification
import tools.jackson.databind.json.JsonMapper

import java.time.Instant

class CalendarCommandServiceSpec extends Specification {

    EventEntryRepository eventRepository = Mock()
    CalendarAccessValidator accessValidator = Mock()
    EventEndAfterStartValidator eventEndAfterStartValidator = Mock()
    ConversionService conversionService = Mock()
    ApplicationEventPublisher eventPublisher = Mock()
    ActiveTeamContext activeTeamContext = Mock()
    CalendarCommandService service = new CalendarCommandService(
        Mock(EventEntrySeriesRepository), eventRepository, Mock(EventEntryUserRepository),
        Mock(CalendarMapper), accessValidator, eventEndAfterStartValidator, conversionService,
        eventPublisher, activeTeamContext)
    JsonMapper jsonMapper = JsonMapper.builder().build()
    UUID teamId = UUID.randomUUID()
    UUID eventId = UUID.randomUUID()

    def "PATCH clears a note explicitly set to null in the reported payload"() {
        given:
        def event = existingEvent()
        def request = jsonMapper.readValue('''{
            "eventTitle":"Οδοντίατρος Αντωνάτου",
            "eventDateTime":"2026-10-13T14:00:00.000Z",
            "notifyDateTime":"2026-09-29T14:00:00.000Z",
            "note":null,
            "locationLabel":"Ασπασία Αντωνάτου Οδοντίατρος"
        }''', EventEntryWriteRequest)

        when:
        service.updateEvent(teamId, eventId, request)

        then:
        1 * eventRepository.findById(eventId) >> Optional.of(event)
        1 * accessValidator.assertEventBelongsToTeam(teamId, event)
        1 * eventRepository.save(event) >> event
        0 * eventPublisher.publishEvent(_)
        event.note == null
        event.eventTitle == 'Οδοντίατρος Αντωνάτου'
        event.eventDateTime == Instant.parse('2026-10-13T14:00:00Z')
        event.notifyDateTime == Instant.parse('2026-09-29T14:00:00Z')
        event.locationLabel == 'Ασπασία Αντωνάτου Οδοντίατρος'
    }

    def "PATCH preserves omitted nullable fields"() {
        given:
        def event = existingEvent()
        def request = jsonMapper.readValue('{"eventTitle":"Updated title"}', EventEntryWriteRequest)

        when:
        service.updateEvent(teamId, eventId, request)

        then:
        1 * eventRepository.findById(eventId) >> Optional.of(event)
        1 * eventRepository.save(event) >> event
        0 * eventPublisher.publishEvent(_)
        event.eventTitle == 'Updated title'
        event.note == 'Original note'
        event.locationLabel == 'Original location'
        event.notifyDateTime == Instant.parse('2026-09-29T14:00:00Z')
    }

    def "PATCH applies explicit nullable field values: #payload"() {
        given:
        def event = existingEvent()
        def request = jsonMapper.readValue(payload, EventEntryWriteRequest)

        when:
        service.updateEvent(teamId, eventId, request)

        then:
        1 * eventRepository.findById(eventId) >> Optional.of(event)
        1 * eventRepository.save(event) >> event
        0 * eventPublisher.publishEvent(_)
        event.note == expectedNote
        event.locationLabel == expectedLocation
        event.notifyDateTime == expectedReminder

        where:
        payload | expectedNote | expectedLocation | expectedReminder
        '{"note":null,"locationLabel":null,"notifyDateTime":null}' | null | null | null
        '{"note":"New note","locationLabel":"New location","notifyDateTime":"2026-10-01T14:00:00Z"}' | 'New note' | 'New location' | Instant.parse('2026-10-01T14:00:00Z')
        '{"note":"","locationLabel":""}' | '' | '' | Instant.parse('2026-09-29T14:00:00Z')
    }

    def "create publishes a schedule notice"() {
        given:
        def seriesId = UUID.randomUUID()
        def request = new EventEntryWriteRequest(
            eventSeriesId: seriesId,
            eventTitle: 'Dentist',
            eventDateTime: Instant.parse('2026-10-14T10:00:00Z'),
            locationLabel: 'Clinic')
        def event = new EventEntry(
            eventEntryId: eventId,
            eventTitle: 'Dentist',
            eventDateTime: request.eventDateTime,
            locationLabel: 'Clinic')

        when:
        service.createEvent(teamId, request)

        then:
        1 * accessValidator.requireSeriesForTeam(teamId, seriesId)
        1 * conversionService.convert(_ as CreateEventEntryContext, EventEntry.class) >> event
        1 * eventRepository.save(event) >> event
        1 * activeTeamContext.requireCurrentUsername() >> 'nik'
        1 * eventPublisher.publishEvent({ CalendarScheduleChangeNotice notice ->
            notice.created()
                && notice.previousStart() == null
                && notice.previousEnd() == null
                && notice.start() == Instant.parse('2026-10-14T10:00:00Z')
                && notice.end() == null
                && notice.eventTitle() == 'Dentist'
                && notice.locationLabel() == 'Clinic'
                && notice.actorUsername() == 'nik'
                && notice.teamId() == teamId
                && notice.eventEntryId() == eventId
        })
    }

    def "create in series publishes a schedule notice"() {
        given:
        def seriesId = UUID.randomUUID()
        def request = new EventEntryWriteRequest(
            eventTitle: 'Dentist',
            eventDateTime: Instant.parse('2026-10-14T10:00:00Z'))
        def event = new EventEntry(
            eventEntryId: eventId,
            eventTitle: 'Dentist',
            eventDateTime: request.eventDateTime)

        when:
        service.createEventInSeries(teamId, seriesId, request)

        then:
        1 * accessValidator.requireSeriesForTeam(teamId, seriesId)
        1 * conversionService.convert(_ as CreateEventEntryContext, EventEntry.class) >> event
        1 * eventRepository.save(event) >> event
        1 * activeTeamContext.requireCurrentUsername() >> 'nik'
        1 * eventPublisher.publishEvent({ CalendarScheduleChangeNotice notice ->
            notice.created() && notice.eventEntryId() == eventId
        })
    }

    def "create with team email suppressed does not publish a schedule notice"() {
        given:
        def seriesId = UUID.randomUUID()
        def request = new EventEntryWriteRequest(
            eventSeriesId: seriesId,
            eventTitle: 'Dentist',
            eventDateTime: Instant.parse('2026-10-14T10:00:00Z'),
            suppressTeamEmail: true)
        def event = new EventEntry(
            eventEntryId: eventId,
            eventTitle: 'Dentist',
            eventDateTime: request.eventDateTime)

        when:
        service.createEvent(teamId, request)

        then:
        1 * accessValidator.requireSeriesForTeam(teamId, seriesId)
        1 * conversionService.convert(_ as CreateEventEntryContext, EventEntry.class) >> event
        1 * eventRepository.save(event) >> event
        0 * eventPublisher.publishEvent(_)
        0 * activeTeamContext.requireCurrentUsername()
    }

    def "PATCH that changes the time but suppresses team email does not publish"() {
        given:
        def event = existingEvent()
        def request = jsonMapper.readValue('''{
            "eventDateTime":"2026-10-14T10:00:00Z",
            "suppressTeamEmail": true
        }''', EventEntryWriteRequest)

        when:
        service.updateEvent(teamId, eventId, request)

        then:
        1 * eventRepository.findById(eventId) >> Optional.of(event)
        1 * eventRepository.save(event) >> event
        0 * eventPublisher.publishEvent(_)
        0 * activeTeamContext.requireCurrentUsername()
        event.eventDateTime == Instant.parse('2026-10-14T10:00:00Z')
    }

    def "PATCH that changes the start or end publishes a schedule notice"() {
        given:
        def event = existingEvent()
        def request = jsonMapper.readValue('''{
            "eventDateTime":"2026-10-14T10:00:00Z",
            "endDateTime":"2026-10-14T11:00:00Z"
        }''', EventEntryWriteRequest)

        when:
        service.updateEvent(teamId, eventId, request)

        then:
        1 * eventRepository.findById(eventId) >> Optional.of(event)
        1 * eventRepository.save(event) >> event
        1 * activeTeamContext.requireCurrentUsername() >> 'nik'
        1 * eventPublisher.publishEvent({ CalendarScheduleChangeNotice notice ->
            !notice.created()
                && notice.previousStart() == Instant.parse('2026-10-13T14:00:00Z')
                && notice.previousEnd() == null
                && notice.start() == Instant.parse('2026-10-14T10:00:00Z')
                && notice.end() == Instant.parse('2026-10-14T11:00:00Z')
                && notice.actorUsername() == 'nik'
                && notice.teamId() == teamId
                && notice.eventEntryId() == eventId
        })
    }

    def "PATCH that changes only the end publishes a schedule notice"() {
        given:
        def event = existingEvent()
        event.endDateTime = Instant.parse('2026-10-13T15:00:00Z')
        def request = jsonMapper.readValue('{"endDateTime":"2026-10-13T16:00:00Z"}', EventEntryWriteRequest)

        when:
        service.updateEvent(teamId, eventId, request)

        then:
        1 * eventRepository.findById(eventId) >> Optional.of(event)
        1 * eventRepository.save(event) >> event
        1 * activeTeamContext.requireCurrentUsername() >> 'nik'
        1 * eventPublisher.publishEvent({ CalendarScheduleChangeNotice notice ->
            !notice.created()
                && notice.previousStart() == Instant.parse('2026-10-13T14:00:00Z')
                && notice.previousEnd() == Instant.parse('2026-10-13T15:00:00Z')
                && notice.start() == Instant.parse('2026-10-13T14:00:00Z')
                && notice.end() == Instant.parse('2026-10-13T16:00:00Z')
        })
    }

    private EventEntry existingEvent() {
        new EventEntry(eventEntryId: eventId, eventTitle: 'Original title',
            eventDateTime: Instant.parse('2026-10-13T14:00:00Z'),
            notifyDateTime: Instant.parse('2026-09-29T14:00:00Z'),
            note: 'Original note', locationLabel: 'Original location')
    }
}
