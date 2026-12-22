package gr.rtlan.schedule.calendar.converter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.calendar.converter.context.CreateEventEntryContext;
import gr.rtlan.schedule.calendar.domain.EventEntry;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface EventEntryConverter extends Converter<CreateEventEntryContext, EventEntry> {

    @Mapping(target = "eventEntryId", ignore = true)
    @Mapping(target = "eventSeriesId", source = "eventSeriesId")
    @Mapping(target = "eventTitle", source = "request.eventTitle")
    @Mapping(target = "eventDateTime", source = "request.eventDateTime")
    @Mapping(target = "endDateTime", source = "request.endDateTime")
    @Mapping(target = "notifyDateTime", source = "request.notifyDateTime")
    @Mapping(target = "note", source = "request.note")
    @Mapping(target = "locationLabel", source = "request.locationLabel")
    @Mapping(target = "markedForDeletion", source = "request.markedForDeletion", defaultValue = "false")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override
    EventEntry convert(@Nullable CreateEventEntryContext source);
}
