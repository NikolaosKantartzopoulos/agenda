package gr.rtlan.schedule.notes.api;

import java.util.UUID;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.notes.dto.FolderCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteEntryDto;
import gr.rtlan.schedule.notes.dto.NoteFolderDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/notes")
@RequiredArgsConstructor
@Tag(name = "Notes · Create")
public class NotesCreateRestApi {

    private final NotesApi notesApi;

    @PostMapping
    @Operation(summary = "Create a note with its own folder")
    public NoteEntryDto createNoteWithOwnFolder(
        @ActiveTeamId UUID teamId,
        @Valid @RequestBody NoteCreateRequest body
    ) {
        return notesApi.createNoteWithOwnFolder(teamId, body);
    }

    @PostMapping("/folders/{folderId}/notes")
    @Operation(summary = "Create a note in an existing folder")
    public NoteEntryDto createNoteInFolder(
        @ActiveTeamId UUID teamId,
        @PathVariable("folderId") UUID folderId,
        @Valid @RequestBody NoteCreateRequest body
    ) {
        return notesApi.createNoteInFolder(teamId, folderId, body);
    }

    @PostMapping("/folders")
    @Operation(summary = "Create an empty note folder")
    public NoteFolderDto createEmptyFolder(
        @ActiveTeamId UUID teamId,
        @Valid @RequestBody FolderCreateRequest body
    ) {
        return notesApi.createEmptyFolder(teamId, body);
    }
}
