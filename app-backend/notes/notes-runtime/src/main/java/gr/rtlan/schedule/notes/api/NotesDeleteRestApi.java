package gr.rtlan.schedule.notes.api;

import java.util.UUID;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/notes")
@RequiredArgsConstructor
@Tag(name = "Notes · Delete")
public class NotesDeleteRestApi {

    private final NotesApi notesApi;

    @DeleteMapping("/{noteId}")
    @Operation(summary = "Delete a note")
    public void deleteNote(
        @ActiveTeamId UUID teamId,
        @PathVariable("noteId") UUID noteId
    ) {
        notesApi.deleteNote(teamId, noteId);
    }

    @DeleteMapping("/folders/{folderId}")
    @Operation(summary = "Delete a folder and its notes")
    public void deleteFolderAndNotes(
        @ActiveTeamId UUID teamId,
        @PathVariable("folderId") UUID folderId
    ) {
        notesApi.deleteFolderAndNotes(teamId, folderId);
    }
}
