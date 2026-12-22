package gr.rtlan.schedule.notes.service;

import java.util.List;
import java.util.UUID;

import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.notes.dto.FolderCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteCreateRequest;
import gr.rtlan.schedule.notes.dto.NoteEntryDto;
import gr.rtlan.schedule.notes.dto.NoteFolderDto;
import gr.rtlan.schedule.notes.dto.NoteMutationDto;
import gr.rtlan.schedule.notes.api.errors.NotesErrorCode;
import gr.rtlan.schedule.notes.api.errors.NotesException;
import gr.rtlan.schedule.notes.converter.context.CreateNoteEntryContext;
import gr.rtlan.schedule.notes.converter.context.CreateNoteFolderContext;
import gr.rtlan.schedule.notes.domain.NoteEntry;
import gr.rtlan.schedule.notes.domain.NoteFolder;
import gr.rtlan.schedule.notes.mapper.NoteMapper;
import gr.rtlan.schedule.notes.repo.NoteEntryRepository;
import gr.rtlan.schedule.notes.repo.NoteFolderRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NotesServiceImpl implements NotesService {

    private final NoteEntryRepository noteEntryRepository;
    private final NoteFolderRepository noteFolderRepository;
    private final NoteMapper noteMapper;
    private final ConversionService conversionService;

    @Override
    public List<NoteEntryDto> getAllNotes(UUID teamId, boolean userOnly) {
        List<NoteEntry> entities = userOnly
            ? noteEntryRepository.findAllByTeamIdAndTeamWideVisibilityFetchFolder(teamId, false)
            : noteEntryRepository.findAllByTeamIdFetchFolder(teamId);
        return entities.stream().map(noteMapper::toDto).toList();
    }

    @Override
    public NoteEntryDto getNoteById(UUID teamId, UUID noteId) {
        NoteEntry entity = noteEntryRepository.findByUuidAndTeamIdFetchFolder(noteId, teamId)
            .orElseThrow(() -> NotesException.of(NotesErrorCode.NOTE_NOT_FOUND));
        return noteMapper.toDto(entity);
    }

    @Override
    public List<NoteEntryDto> getNotesOfFolder(UUID teamId, UUID folderId) {
        if (!noteFolderRepository.existsByUuidAndTeamId(folderId, teamId)) {
            throw NotesException.of(NotesErrorCode.FOLDER_NOT_FOUND);
        }
        return noteEntryRepository.findAllByTeamIdAndFolderUuidFetchFolder(teamId, folderId)
            .stream().map(noteMapper::toDto).toList();
    }

    @Override
    public List<NoteFolderDto> getAllFolders(UUID teamId) {
        return noteFolderRepository.findAllByTeamId(teamId).stream()
            .map(folder -> conversionService.convert(folder, NoteFolderDto.class))
            .toList();
    }

    @Override
    public NoteFolderDto getFolderById(UUID teamId, UUID folderId) {
        NoteFolder folder = noteFolderRepository.findByUuidAndTeamId(folderId, teamId)
            .orElseThrow(() -> NotesException.of(NotesErrorCode.FOLDER_NOT_FOUND));
        return conversionService.convert(folder, NoteFolderDto.class);
    }

    @Override
    @Transactional
    public NoteEntryDto createNoteWithOwnFolder(UUID teamId, NoteCreateRequest body) {
        String title = body.title().trim();
        NoteFolder folder = noteFolderRepository
            .findFirstByTeamIdAndTitleIgnoreCaseOrderByCreatedAtAsc(teamId, title)
            .orElseGet(() -> noteFolderRepository.save(conversionService.convert(
                new CreateNoteFolderContext(teamId, title), NoteFolder.class)));
        return createNoteInFolder(teamId, folder.getUuid(), body);
    }

    @Override
    @Transactional
    public NoteEntryDto createNoteInFolder(UUID teamId, UUID folderId, NoteCreateRequest body) {
        NoteFolder folder = noteFolderRepository.findByUuidAndTeamId(folderId, teamId)
            .orElseThrow(() -> NotesException.of(NotesErrorCode.FOLDER_NOT_FOUND));
        NoteEntry note = conversionService.convert(new CreateNoteEntryContext(teamId, body), NoteEntry.class);
        note.setFolder(folder);
        return noteMapper.toDto(noteEntryRepository.save(note));
    }

    @Override
    @Transactional
    public NoteFolderDto createEmptyFolder(UUID teamId, FolderCreateRequest request) {
        NoteFolder folder = noteFolderRepository.save(conversionService.convert(
            new CreateNoteFolderContext(teamId, request.title()), NoteFolder.class));
        return conversionService.convert(folder, NoteFolderDto.class);
    }

    @Override
    @Transactional
    public NoteFolderDto updateFolderTitle(UUID teamId, UUID folderId, FolderCreateRequest request) {
        NoteFolder folder = noteFolderRepository.findByUuidAndTeamId(folderId, teamId)
            .orElseThrow(() -> NotesException.of(NotesErrorCode.FOLDER_NOT_FOUND));
        folder.setTitle(request.title().trim());
        return conversionService.convert(noteFolderRepository.save(folder), NoteFolderDto.class);
    }

    @Override
    @Transactional
    public NoteMutationDto transferNoteToFolder(UUID teamId, UUID noteId, UUID targetFolderId) {
        NoteEntry note = noteEntryRepository.findByUuidAndTeamId(noteId, teamId)
            .orElseThrow(() -> NotesException.of(NotesErrorCode.NOTE_NOT_FOUND));
        NoteFolder targetFolder = noteFolderRepository.findByUuidAndTeamId(targetFolderId, teamId)
            .orElseThrow(() -> NotesException.of(NotesErrorCode.FOLDER_NOT_FOUND));
        note.setFolder(targetFolder);
        return noteMapper.toMutationDto(noteEntryRepository.saveAndFlush(note));
    }

    @Override
    @Transactional
    public NoteMutationDto updateNote(UUID teamId, UUID noteId, NoteCreateRequest body) {
        NoteEntry existing = noteEntryRepository.findByUuidAndTeamId(noteId, teamId)
            .orElseThrow(() -> NotesException.of(NotesErrorCode.NOTE_NOT_FOUND));

        existing.setTitle(body.title().trim());
        existing.setBody(body.body());
        existing.setTeamWideVisibility(body.teamWideVisibility() != null && body.teamWideVisibility());
        return noteMapper.toMutationDto(noteEntryRepository.saveAndFlush(existing));
    }

    @Override
    @Transactional
    public NoteMutationDto toggleNoteArchive(UUID teamId, UUID noteId) {
        NoteEntry existing = noteEntryRepository.findByUuidAndTeamId(noteId, teamId)
            .orElseThrow(() -> NotesException.of(NotesErrorCode.NOTE_NOT_FOUND));
        existing.setArchived(!existing.isArchived());
        return noteMapper.toMutationDto(noteEntryRepository.saveAndFlush(existing));
    }

    @Override
    @Transactional
    public void deleteNote(UUID teamId, UUID noteId) {
        if (!noteEntryRepository.existsByUuidAndTeamId(noteId, teamId)) {
            throw NotesException.of(NotesErrorCode.NOTE_NOT_FOUND);
        }
        noteEntryRepository.deleteById(noteId);
    }

    @Override
    @Transactional
    public void deleteFolderAndNotes(UUID teamId, UUID folderId) {
        if (!noteFolderRepository.existsByUuidAndTeamId(folderId, teamId)) {
            throw NotesException.of(NotesErrorCode.FOLDER_NOT_FOUND);
        }
        noteFolderRepository.deleteById(folderId);
    }
}
