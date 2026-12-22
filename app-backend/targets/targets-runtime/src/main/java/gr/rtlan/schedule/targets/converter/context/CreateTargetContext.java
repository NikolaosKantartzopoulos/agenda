package gr.rtlan.schedule.targets.converter.context;

import java.util.UUID;

import gr.rtlan.schedule.targets.enums.TargetPeriod;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateTargetContext {

    private final UUID teamId;
    private final String username;
    private final String description;
    private final TargetPeriod period;
    private final String emoji;
}
