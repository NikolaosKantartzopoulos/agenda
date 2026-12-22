package gr.rtlan.schedule.calendar.mapper;

import gr.rtlan.schedule.calendar.dto.EventEntryDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesDto;
import gr.rtlan.schedule.calendar.dto.EventSeriesListDto;
import gr.rtlan.schedule.calendar.domain.EventEntry;
import gr.rtlan.schedule.calendar.domain.EventEntrySeries;
import gr.rtlan.schedule.calendar.repo.EventEntryUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class CalendarMapper {

    private final EventEntryUserRepository eventUserRepository;

    public EventEntryDto toDto(EventEntry event, List<String> participants) {
        EventEntryDto dto = new EventEntryDto();
        dto.setEventEntryId(event.getEventEntryId());
        dto.setEventSeriesId(event.getEventSeriesId());
        dto.setEventTitle(event.getEventTitle());
        dto.setEventDateTime(event.getEventDateTime());
        dto.setEndDateTime(event.getEndDateTime());
        dto.setNotifyDateTime(event.getNotifyDateTime());
        dto.setNote(event.getNote());
        dto.setLocationLabel(event.getLocationLabel());
        dto.setMarkedForDeletion(event.isMarkedForDeletion());
        dto.setCreatedAt(event.getCreatedAt());
        dto.setUpdatedAt(event.getUpdatedAt());
        dto.setParticipantUsernames(participants);
        return dto;
    }

    public EventEntryDto toDto(EventEntry event) {
        return toDto(event, List.of());
    }

    public EventEntryDto toDtoPopulated(EventEntry event) {
        List<String> participants = eventUserRepository.findAllByEventEntryId(event.getEventEntryId())
            .stream().map(user -> user.getUsername()).toList();
        return toDto(event, participants);
    }

    public EventSeriesDto toSeriesDto(EventEntrySeries series) {
        EventSeriesDto dto = new EventSeriesDto();
        dto.setEventSeriesId(series.getEventSeriesId());
        dto.setTeamId(series.getTeamId());
        dto.setSeriesTitle(series.getSeriesTitle());
        dto.setCreatedAt(series.getCreatedAt());
        dto.setUpdatedAt(series.getUpdatedAt());
        return dto;
    }

    public EventSeriesListDto toSeriesListDto(EventEntrySeries series, long eventCount) {
        EventSeriesListDto dto = new EventSeriesListDto();
        dto.setEventSeriesId(series.getEventSeriesId());
        dto.setTeamId(series.getTeamId());
        dto.setSeriesTitle(series.getSeriesTitle());
        dto.setCreatedAt(series.getCreatedAt());
        dto.setUpdatedAt(series.getUpdatedAt());
        dto.setEventCount(eventCount);
        return dto;
    }
}
