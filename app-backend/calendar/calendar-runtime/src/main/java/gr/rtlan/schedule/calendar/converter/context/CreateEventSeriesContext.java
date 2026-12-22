package gr.rtlan.schedule.calendar.converter.context;

import java.util.UUID;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateEventSeriesContext {

    private final UUID teamId;
    private final String seriesTitle;
}
