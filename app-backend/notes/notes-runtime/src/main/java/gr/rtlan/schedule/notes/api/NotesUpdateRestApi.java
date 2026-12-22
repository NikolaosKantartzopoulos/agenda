package gr.rtlan.schedule.notes.api;

import java.util.UUID;

import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.notes.dto.NoteMutationDto;
import gr.rtlan.schedule.notes.dto.FolderCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteFolderDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/notes")
@RequiredArgsConstructor
@Tag(name = "Notes · Update")
public class NotesUpdateRestApi {

    private final NotesApi notesApi;

    @PostMapping("/{noteId}/transfer/{targetFolderId}")
    @Operation(summary = "Transfer a note to another folder")
    public NoteMutationDto transferNoteToFolder(
        @ActiveTeamId UUID teamId,
        @PathVariable("noteId") UUID noteId,
        @PathVariable("targetFolderId") UUID targetFolderId
    ) {
        return notesApi.transferNoteToFolder(teamId, noteId, targetFolderId);
    }

    @PostMapping("/{noteId}/toggle-archive")
    @Operation(summary = "Toggle note archive status")
    public NoteMutationDto toggleNoteArchive(
        @ActiveTeamId UUID teamId,
        @PathVariable("noteId") UUID noteId
    ) {
        return notesApi.toggleNoteArchive(teamId, noteId);
    }

    @PatchMapping("/folders/{folderId}/title")
    @Operation(summary = "Update a folder title")
    public NoteFolderDto updateFolderTitle(
        @ActiveTeamId UUID teamId,
        @PathVariable("folderId") UUID folderId,
        @Valid @RequestBody FolderCreateRequest body
    ) {
        return notesApi.updateFolderTitle(teamId, folderId, body);
    }

    @PutMapping("/{noteId}")
    @Operation(summary = "Update a note")
    public NoteMutationDto updateNote(
        @ActiveTeamId UUID teamId,
        @PathVariable("noteId") UUID noteId,
        @Valid @RequestBody NoteCreateRequest body
    ) {
        return notesApi.updateNote(teamId, noteId, body);
    }
}
