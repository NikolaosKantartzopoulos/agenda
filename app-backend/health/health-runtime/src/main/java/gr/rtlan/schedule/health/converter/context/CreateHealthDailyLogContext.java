package gr.rtlan.schedule.health.converter.context;

import java.util.UUID;

import gr.rtlan.schedule.health.dto.DailyLogRequest;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateHealthDailyLogContext {

    private final UUID teamId;
    private final String username;
    private final DailyLogRequest request;
}
