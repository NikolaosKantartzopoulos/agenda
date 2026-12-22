package gr.rtlan.schedule.calendar.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.calendar.converter.context.CreateEventSeriesContext;
import gr.rtlan.schedule.calendar.domain.EventEntrySeries;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface EventEntrySeriesConverter extends Converter<CreateEventSeriesContext, EventEntrySeries> {

    @Mapping(target = "eventSeriesId", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override
    EventEntrySeries convert(@Nullable CreateEventSeriesContext source);
}
