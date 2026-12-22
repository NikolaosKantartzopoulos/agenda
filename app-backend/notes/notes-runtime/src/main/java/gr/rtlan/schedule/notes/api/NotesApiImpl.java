package gr.rtlan.schedule.notes.api;

import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import gr.rtlan.schedule.notes.dto.FolderCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteEntryDto;
import gr.rtlan.schedule.notes.dto.NoteFolderDto;
import gr.rtlan.schedule.notes.dto.NoteMutationDto;
import gr.rtlan.schedule.notes.service.NotesService;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class NotesApiImpl implements NotesApi {

    private final NotesService notesService;

    @Override
    public List<NoteEntryDto> getAllNotes(UUID teamId, boolean userOnly) {
        return notesService.getAllNotes(teamId, userOnly);
    }
    @Override
    public NoteEntryDto getNoteById(UUID teamId, UUID noteId) {
        return notesService.getNoteById(teamId, noteId);
    }
    @Override
    public List<NoteEntryDto> getNotesOfFolder(UUID teamId, UUID folderId) {
        return notesService.getNotesOfFolder(teamId, folderId);
    }
    @Override
    public List<NoteFolderDto> getAllFolders(UUID teamId) {
        return notesService.getAllFolders(teamId);
    }
    @Override
    public NoteFolderDto getFolderById(UUID teamId, UUID folderId) {
        return notesService.getFolderById(teamId, folderId);
    }
    @Override
    public NoteEntryDto createNoteWithOwnFolder(UUID teamId, NoteCreateRequest body) {
        return notesService.createNoteWithOwnFolder(teamId, body);
    }
    @Override
    public NoteEntryDto createNoteInFolder(UUID teamId, UUID folderId, NoteCreateRequest body) {
        return notesService.createNoteInFolder(teamId, folderId, body);
    }
    @Override
    public NoteFolderDto createEmptyFolder(UUID teamId, FolderCreateRequest request) {
        return notesService.createEmptyFolder(teamId, request);
    }
    @Override
    public NoteFolderDto updateFolderTitle(UUID teamId, UUID folderId, FolderCreateRequest request) {
        return notesService.updateFolderTitle(teamId, folderId, request);
    }
    @Override
    public NoteMutationDto transferNoteToFolder(UUID teamId, UUID noteId, UUID targetFolderId) {
        return notesService.transferNoteToFolder(teamId, noteId, targetFolderId);
    }
    @Override
    public NoteMutationDto updateNote(UUID teamId, UUID noteId, NoteCreateRequest body) {
        return notesService.updateNote(teamId, noteId, body);
    }
    @Override
    public NoteMutationDto toggleNoteArchive(UUID teamId, UUID noteId) {
        return notesService.toggleNoteArchive(teamId, noteId);
    }
    @Override
    public void deleteNote(UUID teamId, UUID noteId) {
        notesService.deleteNote(teamId, noteId);
    }
    @Override
    public void deleteFolderAndNotes(UUID teamId, UUID folderId) {
        notesService.deleteFolderAndNotes(teamId, folderId);
    }
}
