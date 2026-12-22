package gr.rtlan.schedule.health.converter.context;

import java.util.UUID;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateHealthUserTargetContext {

    private final UUID teamId;
    private final String username;
}
