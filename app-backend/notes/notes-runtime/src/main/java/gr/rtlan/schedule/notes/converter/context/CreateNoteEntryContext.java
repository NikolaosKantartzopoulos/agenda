package gr.rtlan.schedule.notes.converter.context;

import java.util.UUID;

import gr.rtlan.schedule.notes.dto.NoteCreateRequest;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateNoteEntryContext {

    private final UUID teamId;
    private final NoteCreateRequest request;
}
