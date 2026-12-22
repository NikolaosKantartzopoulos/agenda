package gr.rtlan.schedule.notes.converter.context;

import java.util.UUID;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateNoteFolderContext {

    private final UUID teamId;
    private final String title;
}
