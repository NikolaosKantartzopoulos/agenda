package gr.rtlan.schedule.notes.api;

import java.util.List;
import java.util.UUID;

import gr.rtlan.schedule.notes.dto.FolderCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteEntryDto;
import gr.rtlan.schedule.notes.dto.NoteFolderDto;
import gr.rtlan.schedule.notes.dto.NoteMutationDto;

public interface NotesApi {

    List<NoteEntryDto> getAllNotes(UUID teamId, boolean userOnly);

    NoteEntryDto getNoteById(UUID teamId, UUID noteId);

    List<NoteEntryDto> getNotesOfFolder(UUID teamId, UUID folderId);

    List<NoteFolderDto> getAllFolders(UUID teamId);

    NoteFolderDto getFolderById(UUID teamId, UUID folderId);

    NoteEntryDto createNoteWithOwnFolder(UUID teamId, NoteCreateRequest body);

    NoteEntryDto createNoteInFolder(UUID teamId, UUID folderId, NoteCreateRequest body);

    NoteFolderDto createEmptyFolder(UUID teamId, FolderCreateRequest request);

    NoteFolderDto updateFolderTitle(UUID teamId, UUID folderId, FolderCreateRequest request);

    NoteMutationDto transferNoteToFolder(UUID teamId, UUID noteId, UUID targetFolderId);

    NoteMutationDto updateNote(UUID teamId, UUID noteId, NoteCreateRequest body);

    NoteMutationDto toggleNoteArchive(UUID teamId, UUID noteId);

    void deleteNote(UUID teamId, UUID noteId);

    void deleteFolderAndNotes(UUID teamId, UUID folderId);
}
