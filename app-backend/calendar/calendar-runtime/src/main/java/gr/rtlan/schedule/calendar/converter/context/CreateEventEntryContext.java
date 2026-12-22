package gr.rtlan.schedule.calendar.converter.context;

import java.util.UUID;

import gr.rtlan.schedule.calendar.dto.EventEntryWriteRequest;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateEventEntryContext {

    private final UUID eventSeriesId;
    private final EventEntryWriteRequest request;
}
