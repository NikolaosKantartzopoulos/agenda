package gr.rtlan.schedule.calendar.service;

import gr.rtlan.schedule.auth.security.ActiveTeamContext;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import gr.rtlan.schedule.calendar.dto.EventEntryWriteRequest;
import gr.rtlan.schedule.calendar.dto.EventSeriesDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesWriteRequest;
import gr.rtlan.schedule.calendar.api.errors.CalendarErrorCode;
import gr.rtlan.schedule.calendar.api.errors.CalendarException;
import gr.rtlan.schedule.calendar.cache.EvictCalendarCaches;
import gr.rtlan.schedule.calendar.converter.context.CreateEventEntryContext;
import gr.rtlan.schedule.calendar.converter.context.CreateEventSeriesContext;
import gr.rtlan.schedule.calendar.domain.EventEntry;
import gr.rtlan.schedule.calendar.domain.EventEntrySeries;
import gr.rtlan.schedule.calendar.domain.EventEntryUser;
import gr.rtlan.schedule.calendar.domain.EventEntryUserId;
import gr.rtlan.schedule.calendar.mapper.CalendarMapper;
import gr.rtlan.schedule.calendar.notice.CalendarScheduleChangeNotice;
import gr.rtlan.schedule.calendar.repo.EventEntryRepository;
import gr.rtlan.schedule.calendar.repo.EventEntrySeriesRepository;
import gr.rtlan.schedule.calendar.repo.EventEntryUserRepository;
import gr.rtlan.schedule.calendar.support.CalendarDataIntegrityMapper;
import gr.rtlan.schedule.calendar.validator.CalendarAccessValidator;
import gr.rtlan.schedule.calendar.validator.EventEndAfterStartContext;
import gr.rtlan.schedule.calendar.validator.EventEndAfterStartValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.core.convert.ConversionService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
@Transactional
public class CalendarCommandService {

    private final EventEntrySeriesRepository seriesRepository;
    private final EventEntryRepository eventRepository;
    private final EventEntryUserRepository eventUserRepository;
    private final CalendarMapper mapper;
    private final CalendarAccessValidator accessValidator;
    private final EventEndAfterStartValidator eventEndAfterStartValidator;
    private final ConversionService conversionService;
    private final ApplicationEventPublisher eventPublisher;
    private final ActiveTeamContext activeTeamContext;

    public EventEntryDto createEvent(UUID teamId, EventEntryWriteRequest body) {
        UUID targetSeriesId = body.getEventSeriesId();

        if (targetSeriesId != null) {
            accessValidator.requireSeriesForTeam(teamId, targetSeriesId);
        } else {
            targetSeriesId = findOrCreateTodoSeries(teamId).getEventSeriesId();
        }

        validateEndAfterStart(body.getEventDateTime(), body.getEndDateTime());

        EventEntry event = conversionService.convert(
            new CreateEventEntryContext(targetSeriesId, body), EventEntry.class);

        EventEntry saved = eventRepository.save(event);
        publishCreated(teamId, saved, body);
        return mapper.toDtoPopulated(saved);
    }

    public EventSeriesDto createSeries(UUID teamId, EventSeriesWriteRequest body) {
        EventEntrySeries entity = conversionService.convert(
            new CreateEventSeriesContext(teamId, body.getSeriesTitle()), EventEntrySeries.class);

        return mapper.toSeriesDto(seriesRepository.save(entity));
    }

    public EventSeriesDto updateSeries(UUID teamId, UUID seriesId, EventSeriesWriteRequest body) {
        var existing = accessValidator.requireSeriesForTeam(teamId, seriesId);

        if (body.getSeriesTitle() != null && !body.getSeriesTitle().isBlank()) {
            existing.setSeriesTitle(body.getSeriesTitle());
        }
        return mapper.toSeriesDto(seriesRepository.save(existing));
    }

    public Map<String, Integer> deleteAllEmptySeries(UUID teamId) {
        List<EventEntrySeries> all = seriesRepository.findByTeamIdOrderByUpdatedAtDesc(teamId);
        AtomicInteger deleted = new AtomicInteger();
        all.forEach(series -> {
            if (!series.getTeamId().equals(teamId)) {
                return;
            }
            UUID seriesId = series.getEventSeriesId();
            if (eventRepository.countByEventSeriesId(seriesId) == 0) {
                seriesRepository.delete(series);
                deleted.incrementAndGet();
            }
        });
        return Map.of("deletedCount", deleted.get());
    }

    public void deleteSeries(UUID teamId, UUID seriesId) {
        var existing = accessValidator.requireSeriesForTeam(teamId, seriesId);
        seriesRepository.delete(existing);
    }

    public EventEntryDto createEventInSeries(UUID teamId, UUID seriesId, EventEntryWriteRequest body) {
        accessValidator.requireSeriesForTeam(teamId, seriesId);

        validateEndAfterStart(body.getEventDateTime(), body.getEndDateTime());

        EventEntry event = conversionService.convert(
            new CreateEventEntryContext(seriesId, body), EventEntry.class);

        EventEntry saved = eventRepository.save(event);
        publishCreated(teamId, saved, body);
        return mapper.toDto(saved);
    }

    public EventEntryDto updateEvent(UUID teamId, UUID eventEntryId, EventEntryWriteRequest body) {
        var event = requireEventForTeam(teamId, eventEntryId);
        Instant previousStart = event.getEventDateTime();
        Instant previousEnd = event.getEndDateTime();

        if (body.getEventTitle() != null && !body.getEventTitle().isBlank()) event.setEventTitle(body.getEventTitle());
        if (body.getEventDateTime() != null) event.setEventDateTime(body.getEventDateTime());
        if (body.hasEndDateTime()) event.setEndDateTime(body.getEndDateTime());
        if (body.hasNotifyDateTime()) event.setNotifyDateTime(body.getNotifyDateTime());
        if (body.hasNote()) event.setNote(body.getNote());
        if (body.hasLocationLabel()) event.setLocationLabel(body.getLocationLabel());
        if (body.hasMarkedForDeletion()) event.setMarkedForDeletion(Boolean.TRUE.equals(body.getMarkedForDeletion()));

        validateEndAfterStart(event.getEventDateTime(), event.getEndDateTime());

        EventEntry saved = eventRepository.save(event);
        publishIfScheduleChanged(teamId, saved, previousStart, previousEnd, body);
        return mapper.toDtoPopulated(saved);
    }

    public void deleteEvent(UUID teamId, UUID eventEntryId) {
        var event = requireEventForTeam(teamId, eventEntryId);
        eventRepository.delete(event);
    }

    @EvictCalendarCaches
    public int purgeMarkedPastEvents() {
        return eventRepository.deleteMarkedPastEvents(Instant.now());
    }

    public void addParticipant(UUID teamId, UUID eventEntryId, String username) {
        requireEventForTeam(teamId, eventEntryId);
        eventUserRepository.save(new EventEntryUser(eventEntryId, username));
    }

    public void removeParticipant(UUID teamId, UUID eventEntryId, String username) {
        requireEventForTeam(teamId, eventEntryId);
        eventUserRepository.deleteById(new EventEntryUserId(eventEntryId, username));
    }

    public EventEntryDto transferEventToAnotherSeries(UUID teamId, UUID eventEntryId, UUID targetSeriesId) {
        var event = requireEventForTeam(teamId, eventEntryId);
        accessValidator.requireSeriesForTeam(teamId, targetSeriesId);

        if (event.getEventSeriesId().equals(targetSeriesId)) return mapper.toDtoPopulated(event);

        event.setEventSeriesId(targetSeriesId);
        return mapper.toDtoPopulated(eventRepository.save(event));
    }

    private void publishCreated(UUID teamId, EventEntry event, EventEntryWriteRequest body) {
        if (suppressesTeamEmail(body)) {
            return;
        }
        eventPublisher.publishEvent(notice(teamId, event, null, null, true));
    }

    private void publishIfScheduleChanged(
        UUID teamId,
        EventEntry event,
        Instant previousStart,
        Instant previousEnd,
        EventEntryWriteRequest body
    ) {
        if (suppressesTeamEmail(body)) {
            return;
        }
        if (Objects.equals(previousStart, event.getEventDateTime())
            && Objects.equals(previousEnd, event.getEndDateTime())) {
            return;
        }
        eventPublisher.publishEvent(notice(teamId, event, previousStart, previousEnd, false));
    }

    private static boolean suppressesTeamEmail(EventEntryWriteRequest body) {
        return Boolean.TRUE.equals(body.getSuppressTeamEmail());
    }

    private CalendarScheduleChangeNotice notice(
        UUID teamId,
        EventEntry event,
        Instant previousStart,
        Instant previousEnd,
        boolean created
    ) {
        return new CalendarScheduleChangeNotice(
            teamId,
            event.getEventEntryId(),
            event.getEventTitle(),
            event.getLocationLabel(),
            activeTeamContext.requireCurrentUsername(),
            previousStart,
            previousEnd,
            event.getEventDateTime(),
            event.getEndDateTime(),
            created
        );
    }

    private void validateEndAfterStart(Instant start, Instant end) {
        eventEndAfterStartValidator.validate(new EventEndAfterStartContext(start, end));
    }

    private EventEntry requireEventForTeam(UUID teamId, UUID eventEntryId) {
        var event = eventRepository.findById(eventEntryId)
            .orElseThrow(() -> CalendarException.of(CalendarErrorCode.EVENT_NOT_FOUND));
        accessValidator.assertEventBelongsToTeam(teamId, event);
        return event;
    }

    private EventEntrySeries findOrCreateTodoSeries(UUID teamId) {
        return seriesRepository.findTodoSeriesByTeamId(teamId).stream()
            .findFirst()
            .orElseGet(() -> createTodoSeries(teamId));
    }

    private EventEntrySeries createTodoSeries(UUID teamId) {
        try {
            return seriesRepository.save(
                conversionService.convert(new CreateEventSeriesContext(teamId, "To do"), EventEntrySeries.class)
            );
        } catch (DataIntegrityViolationException ex) {
            return seriesRepository.findTodoSeriesByTeamId(teamId).stream()
                .findFirst()
                .orElseThrow(() -> CalendarDataIntegrityMapper.toCalendarException(ex));
        }
    }
}
