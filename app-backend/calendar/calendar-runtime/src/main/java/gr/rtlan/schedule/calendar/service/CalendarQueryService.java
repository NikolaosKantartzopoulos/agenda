package gr.rtlan.schedule.calendar.service;

import gr.rtlan.schedule.calendar.dto.CalendarHomeTodayResponse;
import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesListDto;
import gr.rtlan.schedule.calendar.api.errors.CalendarErrorCode;
import gr.rtlan.schedule.calendar.api.errors.CalendarException;
import gr.rtlan.schedule.calendar.domain.EventEntry;
import gr.rtlan.schedule.calendar.domain.EventEntrySeries;
import gr.rtlan.schedule.calendar.domain.EventEntryUser;
import gr.rtlan.schedule.calendar.mapper.CalendarMapper;
import gr.rtlan.schedule.calendar.repo.EventEntryRepository;
import gr.rtlan.schedule.calendar.repo.EventEntrySeriesRepository;
import gr.rtlan.schedule.calendar.repo.EventEntryUserRepository;
import gr.rtlan.schedule.calendar.repo.proj.EventSeriesEventCount;
import gr.rtlan.schedule.calendar.validator.CalendarAccessValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class CalendarQueryService {

    private final EventEntrySeriesRepository seriesRepository;
    private final EventEntryRepository eventRepository;
    private final EventEntryUserRepository eventUserRepository;
    private final CalendarMapper mapper;
    private final CalendarAccessValidator accessValidator;

    public CalendarHomeTodayResponse getHomeTodayEvents(UUID teamId, String userId, String tz, String includes) {
        ZoneId zone = parseZone(tz);
        return getHomeEventsForDate(teamId, userId, tz, LocalDate.now(zone), includes);
    }

    public CalendarHomeTodayResponse getHomeEventsForDate(
        UUID teamId,
        String userId,
        String tz,
        LocalDate date,
        String includes
    ) {
        ZoneId zone = parseZone(tz);
        Instant startOfDay = date.atStartOfDay(zone).toInstant();
        Instant endOfDay = date.plusDays(1).atStartOfDay(zone).toInstant();
        Instant now = Instant.now();

        List<UUID> seriesIds = loadSeriesIds(teamId);
        if (seriesIds.isEmpty()) {
            return new CalendarHomeTodayResponse(List.of(), List.of());
        }

        List<EventEntry> candidates = eventRepository.findHomeTodayCandidates(seriesIds, startOfDay, endOfDay);
        if (candidates.isEmpty()) {
            return new CalendarHomeTodayResponse(List.of(), List.of());
        }

        Map<UUID, List<String>> userMap = loadParticipantUsernames(candidates);

        List<EventEntry> eventsToday = candidates.stream()
            .filter(event -> event.getEventDateTime() != null
                && !event.getEventDateTime().isBefore(startOfDay)
                && event.getEventDateTime().isBefore(endOfDay)
                && !event.getEventDateTime().isBefore(now))
            .toList();

        List<EventEntry> notifyToday = candidates.stream()
            .filter(event -> event.getNotifyDateTime() != null
                && !event.getNotifyDateTime().isBefore(startOfDay)
                && event.getNotifyDateTime().isBefore(endOfDay))
            .toList();

        return new CalendarHomeTodayResponse(
            mapEventsToDtos(
                eventsToday,
                userId,
                includes,
                Comparator.comparing(EventEntry::getEventDateTime),
                userMap
            ),
            mapEventsToDtos(
                notifyToday,
                userId,
                includes,
                Comparator.comparing(event -> event.getNotifyDateTime() != null
                    ? event.getNotifyDateTime()
                    : event.getEventDateTime()),
                userMap
            )
        );
    }

    public List<EventEntryDto> getDigestEventsInRange(
        UUID teamId,
        String userId,
        String tz,
        LocalDate fromInclusive,
        LocalDate toInclusive
    ) {
        ZoneId zone = parseZone(tz);
        Instant from = fromInclusive.atStartOfDay(zone).toInstant();
        Instant toExclusive = toInclusive.plusDays(1).atStartOfDay(zone).toInstant();

        List<UUID> seriesIds = loadSeriesIds(teamId);
        if (seriesIds.isEmpty()) {
            return List.of();
        }

        List<EventEntry> events = eventRepository
            .findByEventSeriesIdInAndEventDateTimeGreaterThanEqualAndEventDateTimeLessThan(
                seriesIds,
                from,
                toExclusive
            );

        return mapEventsToDtos(
            events,
            userId,
            null,
            Comparator.comparing(EventEntry::getEventDateTime)
        );
    }

    public List<EventEntryDto> getDigestMidWeekTomorrowEvents(
        UUID teamId,
        String userId,
        String tz,
        LocalDate day,
        Instant modifiedAfter
    ) {
        ZoneId zone = parseZone(tz);
        Instant from = day.atStartOfDay(zone).toInstant();
        Instant toExclusive = day.plusDays(1).atStartOfDay(zone).toInstant();

        List<UUID> seriesIds = loadSeriesIds(teamId);
        if (seriesIds.isEmpty()) {
            return List.of();
        }

        List<EventEntry> events = eventRepository.findDigestMidWeekTomorrowCandidates(
            seriesIds,
            from,
            toExclusive,
            modifiedAfter
        );

        return mapEventsToDtos(
            events,
            userId,
            null,
            Comparator.comparing(EventEntry::getEventDateTime)
        );
    }

    public List<EventEntryDto> getEventsNotifyToday(UUID teamId, String userId, String tz, String includes) {
        ZoneId zone = parseZone(tz);
        LocalDate today = LocalDate.now(zone);
        Instant startOfDay = today.atStartOfDay(zone).toInstant();
        Instant endOfDay = today.plusDays(1).atStartOfDay(zone).toInstant();

        List<UUID> seriesIds = loadSeriesIds(teamId);
        if (seriesIds.isEmpty()) {
            return List.of();
        }

        List<EventEntry> events = eventRepository
            .findByEventSeriesIdInAndNotifyDateTimeIsNotNullAndNotifyDateTimeGreaterThanEqualAndNotifyDateTimeLessThan(
                seriesIds, startOfDay, endOfDay);

        return mapEventsToDtos(
            events,
            userId,
            includes,
            Comparator.comparing(event -> event.getNotifyDateTime() != null ? event.getNotifyDateTime() : event.getEventDateTime())
        );
    }

    public List<EventEntryDto> getEventsToday(UUID teamId, String userId, String tz, String includes) {
        ZoneId zone = parseZone(tz);
        LocalDate today = LocalDate.now(zone);
        Instant startOfDay = today.atStartOfDay(zone).toInstant();
        Instant endOfDay = today.plusDays(1).atStartOfDay(zone).toInstant();
        Instant now = Instant.now();

        List<UUID> seriesIds = loadSeriesIds(teamId);
        if (seriesIds.isEmpty()) {
            return List.of();
        }

        List<EventEntry> events = eventRepository
            .findByEventSeriesIdInAndEventDateTimeGreaterThanEqualAndEventDateTimeLessThan(
                seriesIds, startOfDay, endOfDay)
            .stream()
            .filter(event -> event.getEventDateTime() != null && !event.getEventDateTime().isBefore(now))
            .toList();

        return mapEventsToDtos(
            events,
            userId,
            includes,
            Comparator.comparing(EventEntry::getEventDateTime)
        );
    }

    public List<EventEntryDto> getEventsByEventTime(UUID teamId, String userId, String pastEntriesParam, String includes) {
        var mode = PastEntriesMode.fromParam(pastEntriesParam);
        var now = Instant.now();

        List<UUID> seriesIds = loadSeriesIds(teamId);
        if (seriesIds.isEmpty()) {
            return List.of();
        }

        List<EventEntry> events = loadEventsByMode(seriesIds, mode, now);
        return mapEventsToDtos(
            events,
            userId,
            includes,
            Comparator.comparing(EventEntry::getEventDateTime)
        );
    }

    public List<EventEntryDto> getEventsByNotifyTime(UUID teamId, String userId, String pastEntriesParam, String includes) {
        var mode = PastEntriesMode.fromParam(pastEntriesParam);
        var now = Instant.now();

        List<UUID> seriesIds = loadSeriesIds(teamId);
        if (seriesIds.isEmpty()) {
            return List.of();
        }

        List<EventEntry> events = loadEventsByMode(seriesIds, mode, now);
        return mapEventsToDtos(
            events,
            userId,
            includes,
            Comparator.comparing(event -> event.getNotifyDateTime() != null ? event.getNotifyDateTime() : event.getEventDateTime())
        );
    }

    public List<EventSeriesListDto> getSeriesForTeam(UUID teamId, String userId, String pastEntriesParam, String includes) {
        var mode = PastEntriesMode.fromParam(pastEntriesParam);
        var now = Instant.now();

        List<EventEntrySeries> allSeries = seriesRepository.findByTeamIdOrderByUpdatedAtDesc(teamId);
        if (allSeries.isEmpty()) {
            return List.of();
        }

        List<UUID> seriesIds = allSeries.stream().map(EventEntrySeries::getEventSeriesId).toList();
        Map<UUID, Long> eventCountsBySeries = loadEventCountsBySeries(seriesIds);
        List<EventEntry> modeFilteredEvents = loadEventsByMode(seriesIds, mode, now);

        Map<UUID, List<EventEntry>> eventsBySeries = modeFilteredEvents.stream()
            .collect(Collectors.groupingBy(EventEntry::getEventSeriesId));

        Map<UUID, List<String>> userMap = Map.of();
        if (userId != null && !userId.isBlank()) {
            userMap = loadParticipantUsernames(modeFilteredEvents);
        }
        Map<UUID, List<String>> finalUserMap = userMap;

        return allSeries.stream()
            .filter(series -> {
                if (includes != null && !includes.isBlank()) {
                    String title = series.getSeriesTitle() != null ? series.getSeriesTitle().toLowerCase() : "";
                    if (!title.contains(includes.toLowerCase())) {
                        return false;
                    }
                }

                long totalEvents = eventCountsBySeries.getOrDefault(series.getEventSeriesId(), 0L);
                if (totalEvents == 0) {
                    return true;
                }

                List<EventEntry> validTimeEvents = eventsBySeries.getOrDefault(series.getEventSeriesId(), List.of());
                if (validTimeEvents.isEmpty()) {
                    return false;
                }

                if (userId != null && !userId.isBlank()) {
                    boolean hasUser = validTimeEvents.stream()
                        .anyMatch(event -> finalUserMap.getOrDefault(event.getEventEntryId(), List.of()).contains(userId));
                    if (!hasUser) {
                        return false;
                    }
                }
                return true;
            })
            .map(series -> {
                long count = eventCountsBySeries.getOrDefault(series.getEventSeriesId(), 0L);
                return mapper.toSeriesListDto(series, Math.toIntExact(count));
            })
            .toList();
    }

    public EventEntryDto getEvent(UUID teamId, UUID eventEntryId) {
        var event = eventRepository.findById(eventEntryId)
            .orElseThrow(() -> CalendarException.of(CalendarErrorCode.EVENT_NOT_FOUND));
        accessValidator.assertEventBelongsToTeam(teamId, event);
        return mapper.toDtoPopulated(event);
    }

    private List<UUID> loadSeriesIds(UUID teamId) {
        return seriesRepository.findByTeamIdOrderByUpdatedAtDesc(teamId).stream()
            .map(EventEntrySeries::getEventSeriesId)
            .toList();
    }

    private List<EventEntry> loadEventsByMode(List<UUID> seriesIds, PastEntriesMode mode, Instant now) {
        return switch (mode) {
            case FUTURE_ONLY -> eventRepository.findByEventSeriesIdInAndEventDateTimeGreaterThanEqual(seriesIds, now);
            case PAST_ONLY -> eventRepository.findByEventSeriesIdInAndEventDateTimeLessThan(seriesIds, now);
            case ALL -> eventRepository.findByEventSeriesIdIn(seriesIds);
        };
    }

    private Map<UUID, Long> loadEventCountsBySeries(List<UUID> seriesIds) {
        if (seriesIds.isEmpty()) {
            return Map.of();
        }
        return eventRepository.countGroupedByEventSeriesId(seriesIds).stream()
            .collect(Collectors.toMap(EventSeriesEventCount::getEventSeriesId, EventSeriesEventCount::getEventCount));
    }

    private Map<UUID, List<String>> loadParticipantUsernames(List<EventEntry> events) {
        List<UUID> eventIds = events.stream().map(EventEntry::getEventEntryId).toList();
        if (eventIds.isEmpty()) {
            return Map.of();
        }
        List<EventEntryUser> participants = eventUserRepository.findByEventEntryIdIn(eventIds);
        return participants.stream().collect(Collectors.groupingBy(
            EventEntryUser::getEventEntryId,
            Collectors.mapping(EventEntryUser::getUsername, Collectors.toList())
        ));
    }

    private List<EventEntryDto> mapEventsToDtos(
        List<EventEntry> events,
        String userId,
        String includes,
        Comparator<EventEntry> sorter
    ) {
        if (events.isEmpty()) {
            return List.of();
        }

        return mapEventsToDtos(events, userId, includes, sorter, loadParticipantUsernames(events));
    }

    private List<EventEntryDto> mapEventsToDtos(
        List<EventEntry> events,
        String userId,
        String includes,
        Comparator<EventEntry> sorter,
        Map<UUID, List<String>> userMap
    ) {
        if (events.isEmpty()) {
            return List.of();
        }

        Stream<EventEntry> stream = events.stream();

        if (userId != null && !userId.isBlank()) {
            stream = stream.filter(event -> userMap.getOrDefault(event.getEventEntryId(), List.of()).contains(userId));
        }

        if (includes != null && !includes.isBlank()) {
            String needle = includes.toLowerCase();
            stream = stream.filter(event -> {
                String haystack = (
                    (event.getEventTitle() != null ? event.getEventTitle() + " " : "") +
                        (event.getNote() != null ? event.getNote() + " " : "") +
                        (event.getLocationLabel() != null ? event.getLocationLabel() + " " : "") +
                        (event.getEventDateTime() != null ? event.getEventDateTime().toString() + " " : "") +
                        (event.getNotifyDateTime() != null ? event.getNotifyDateTime().toString() + " " : "") +
                        String.join(" ", userMap.getOrDefault(event.getEventEntryId(), List.of()))
                ).toLowerCase();
                return haystack.contains(needle);
            });
        }

        return stream.sorted(sorter)
            .map(event -> mapper.toDto(event, userMap.getOrDefault(event.getEventEntryId(), List.of())))
            .toList();
    }

    private ZoneId parseZone(String tz) {
        try {
            return (tz != null && !tz.isBlank()) ? ZoneId.of(tz) : ZoneId.systemDefault();
        } catch (Exception e) {
            return ZoneId.systemDefault();
        }
    }
}
