package gr.rtlan.schedule.notes.mapper;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.notes.dto.NoteEntryDto;
import gr.rtlan.schedule.notes.dto.NoteMutationDto;
import gr.rtlan.schedule.notes.domain.NoteEntry;
import gr.rtlan.schedule.notes.domain.NoteFolder;

@Component
public class NoteMapper {

    public NoteEntryDto toDto(NoteEntry entity) {
        NoteFolder folder = entity.getFolder();
        return new NoteEntryDto(
            entity.getUuid(),
            entity.getTitle(),
            entity.getBody(),
            entity.isTeamWideVisibility(),
            entity.isArchived(),
            folder.getUuid(),
            folder.getTitle(),
            entity.getUpdatedAt()
        );
    }

    public NoteMutationDto toMutationDto(NoteEntry entity) {
        return new NoteMutationDto(
            entity.getUuid(),
            entity.getTitle(),
            entity.getBody(),
            entity.isTeamWideVisibility(),
            entity.getTeamId(),
            entity.getCreatedAt(),
            entity.getUpdatedAt(),
            entity.isArchived()
        );
    }
}
