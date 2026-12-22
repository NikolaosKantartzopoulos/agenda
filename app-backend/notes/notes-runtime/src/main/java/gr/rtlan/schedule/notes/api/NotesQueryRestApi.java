package gr.rtlan.schedule.notes.api;

import java.util.List;
import java.util.UUID;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.notes.dto.NoteEntryDto;
import gr.rtlan.schedule.notes.dto.NoteFolderDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/notes")
@RequiredArgsConstructor
@Tag(name = "Notes · Query")
public class NotesQueryRestApi {

    private final NotesApi notesApi;

    @GetMapping
    @Operation(summary = "List all notes for the active team")
    public List<NoteEntryDto> getAllNotes(
        @ActiveTeamId UUID teamId,
        @RequestParam(name = "userOnly", defaultValue = "false") boolean userOnly
    ) {
        return notesApi.getAllNotes(teamId, userOnly);
    }

    @GetMapping("/{noteId}")
    @Operation(summary = "Get a note by id")
    public NoteEntryDto getNoteById(
        @ActiveTeamId UUID teamId,
        @PathVariable("noteId") UUID noteId
    ) {
        return notesApi.getNoteById(teamId, noteId);
    }

    @GetMapping("/folders/{folderId}/notes")
    @Operation(summary = "List notes in a folder")
    public List<NoteEntryDto> getNotesOfFolder(
        @ActiveTeamId UUID teamId,
        @PathVariable("folderId") UUID folderId
    ) {
        return notesApi.getNotesOfFolder(teamId, folderId);
    }

    @GetMapping("/folders")
    @Operation(summary = "List all note folders")
    public List<NoteFolderDto> getAllFolders(@ActiveTeamId UUID teamId) {
        return notesApi.getAllFolders(teamId);
    }

    @GetMapping("/folders/{folderId}")
    @Operation(summary = "Get a note folder by id")
    public NoteFolderDto getFolderById(
        @ActiveTeamId UUID teamId,
        @PathVariable("folderId") UUID folderId
    ) {
        return notesApi.getFolderById(teamId, folderId);
    }
}
